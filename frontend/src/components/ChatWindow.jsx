import React, { useState, useEffect, useRef } from 'react'
import { FiSend, FiUser, FiCpu, FiPaperclip } from 'react-icons/fi'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'

export default function ChatWindow({ conversation, onUpdateConversation }) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState({ bom: null, netlist: null })
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const fileInputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [conversation?.messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Function to extract markdown content from code blocks
  const extractMarkdownFromCodeBlock = (text) => {
    if (!text) return text;
    
    const markdownRegex = /```markdown\n([\s\S]*?)\n```/;
    const match = text.match(markdownRegex);
    return match ? match[1] : text;
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileUpload = (e, fileType) => {
    const file = e.target.files[0]
    if (file) {
      // Determine file type based on extension or user selection
      const fileName = file.name.toLowerCase()
      let detectedType = fileType
      
      if (!fileType) {
        if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
          detectedType = 'bom'
        } else if (fileName.endsWith('.ipc') || fileName.endsWith('.net')) {
          detectedType = 'netlist'
        } else {
          detectedType = 'bom' // Default fallback
        }
      }

      setUploadedFiles(prev => ({
        ...prev,
        [detectedType]: file
      }))
      
      // Add a message showing the file was uploaded
      const fileMessage = {
        id: Date.now(),
        from: 'user',
        text: `📎 ${detectedType.toUpperCase()} file uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
        timestamp: new Date().toISOString()
      }

      const updatedMessages = [...(conversation?.messages || []), fileMessage]
      onUpdateConversation(conversation?.id, updatedMessages)
      
      // Clear the file input
      e.target.value = ''
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      from: 'user',
      text: input.trim(),
      timestamp: new Date().toISOString()
    }

    // Add user message immediately
    const updatedMessages = [...(conversation?.messages || []), userMessage]
    onUpdateConversation(conversation?.id, updatedMessages)
    
    setInput('')
    setIsLoading(true)
    
    // Reset uploaded files after sending
    setUploadedFiles({ bom: null, netlist: null })

    try {
      let response;
      
      // Check if we have files to upload
      if (uploadedFiles.bom && uploadedFiles.netlist) {
        // Send files to backend using FormData
        const formData = new FormData()
        formData.append('bom_file', uploadedFiles.bom)
        formData.append('netlist_file', uploadedFiles.netlist)
        
        response = await axios.post('http://localhost:8080/api/generate', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
      }

      console.log(response)

      // Simple response handling - just check if OK and display test plan
      let messageText = "No test plan generated";
      
      if (response.data.status === "OK" && response.data.test_plan) {
        messageText = response.data.test_plan;
      } else if (response.data.message) {
        messageText = response.data.message;
      }

      const botMessage = {
        id: Date.now() + 1,
        from: 'bot',
        text: messageText,
        timestamp: new Date().toISOString(),
        isMarkdown: true
      }

      const finalMessages = [...updatedMessages, botMessage]
      onUpdateConversation(conversation?.id, finalMessages)

    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage = {
        id: Date.now() + 1,
        from: 'bot',
        text: `Error: ${error.message}. Backend status: ${error.response?.status || 'Unknown'}`,
        timestamp: new Date().toISOString()
      }

      const finalMessages = [...updatedMessages, errorMessage]
      onUpdateConversation(conversation?.id, finalMessages)
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const renderMessageContent = (msg) => {
    if (msg.isMarkdown) {
      const markdownContent = extractMarkdownFromCodeBlock(msg.text);
      return (
        <div className="markdown-content">
          <ReactMarkdown>{markdownContent}</ReactMarkdown>
        </div>
      );
    }
    return msg.text;
  }

  const messages = conversation?.messages || []

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.length === 0 ? (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%',
            textAlign: 'center',
            color: 'var(--text-muted)'
          }}>
            <FiCpu size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <h3 style={{ marginBottom: '8px', color: 'var(--text-secondary)' }}>
              Welcome to Aeronix AI
            </h3>
            <p>Start a conversation by typing a message below.</p>
            <p style={{ fontSize: '14px', marginTop: '8px', opacity: 0.7 }}>
              This will hit the FastAPI backend on localhost:8080
            </p>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`message ${msg.from}`}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '12px' 
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: msg.from === 'user' 
                    ? 'linear-gradient(135deg, var(--accent-teal), var(--aeronix-light-teal))'
                    : 'var(--panel-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: msg.from === 'bot' ? '1px solid var(--border-subtle)' : 'none'
                }}>
                  {msg.from === 'user' ? (
                    <FiUser size={16} color="white" />
                  ) : (
                    <FiCpu size={16} color="var(--accent-teal)" />
                  )}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div 
                    className="text" 
                    style={{ 
                      marginBottom: '4px',
                      whiteSpace: msg.isMarkdown ? 'normal' : 'pre-wrap',
                      ...(msg.isMarkdown && {
                        background: 'var(--panel-light)',
                        padding: '16px',
                        borderRadius: '12px',
                        border: '1px solid var(--border-subtle)',
                        maxHeight: '400px',
                        overflowY: 'auto'
                      })
                    }}
                  >
                    {renderMessageContent(msg)}
                  </div>
                  {msg.timestamp && (
                    <div style={{ 
                      fontSize: '12px', 
                      color: 'var(--text-muted)',
                      opacity: 0.7
                    }}>
                      {formatTime(msg.timestamp)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="message bot">
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-start', 
              gap: '12px' 
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--panel-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: '1px solid var(--border-subtle)'
              }}>
                <FiCpu size={16} color="var(--accent-teal)" />
              </div>
              
              <div style={{ flex: 1 }}>
                <div className="text">
                  <span className="loading-dots">Connecting to FastAPI backend</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* File Status Display */}
      {(uploadedFiles.bom || uploadedFiles.netlist) && (
        <div style={{
          padding: '12px 16px',
          background: 'var(--panel-light)',
          borderTop: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ 
            fontSize: '12px', 
            color: 'var(--text-muted)', 
            fontWeight: '500',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Uploaded Files
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {uploadedFiles.bom && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--success-light)',
                color: 'var(--success)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '500'
              }}>
                <span>📊</span>
                <span>BOM: {uploadedFiles.bom.name}</span>
                <button
                  onClick={() => setUploadedFiles(prev => ({ ...prev, bom: null }))}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--success)',
                    cursor: 'pointer',
                    padding: '2px',
                    borderRadius: '4px'
                  }}
                >
                  ×
                </button>
              </div>
            )}
            {uploadedFiles.netlist && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--accent-teal-light)',
                color: 'var(--accent-teal)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '500'
              }}>
                <span>🔗</span>
                <span>Netlist: {uploadedFiles.netlist.name}</span>
                <button
                  onClick={() => setUploadedFiles(prev => ({ ...prev, netlist: null }))}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-teal)',
                    cursor: 'pointer',
                    padding: '2px',
                    borderRadius: '4px'
                  }}
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      
      <div className="composer">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message or upload BOM/Netlist files to generate test plan..."
          disabled={isLoading}
          style={{
            opacity: isLoading ? 0.7 : 1
          }}
        />
        
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={(e) => handleFileUpload(e)}
          style={{ display: 'none' }}
          accept=".xlsx,.xls,.csv,.ipc,.net"
        />
        
        {/* File upload button */}
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'var(--aeronix-light-gray)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--accent-teal)',
            padding: '16px 20px',
            borderRadius: '12px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            minWidth: '60px'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(46, 125, 122, 0.1)'
            e.target.style.borderColor = 'var(--accent-teal)'
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'var(--aeronix-light-gray)'
            e.target.style.borderColor = 'var(--border-subtle)'
          }}
        >
          <FiPaperclip size={16} />
        </button>
        
        <button 
          onClick={handleSend} 
          disabled={!input.trim() || isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <FiSend size={16} />
          Send
        </button>
      </div>
    </div>
  )
}
