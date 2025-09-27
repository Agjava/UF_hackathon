import React, { useState, useEffect } from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import ChatWindow from './ChatWindow'
import { v4 as uuidv4 } from 'uuid'

export default function ChatLayout() {
  const [conversations, setConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      if (mobile) {
        setIsSidebarCollapsed(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Load conversations from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('aeronix-conversations')
    if (saved) {
      const parsedConversations = JSON.parse(saved)
      setConversations(parsedConversations)
      if (parsedConversations.length > 0) {
        setActiveConversationId(parsedConversations[0].id)
      }
    }
    // Don't create initial conversation automatically - let user create when needed
  }, [])

  // Save conversations to localStorage whenever they change
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem('aeronix-conversations', JSON.stringify(conversations))
    } else {
      localStorage.removeItem('aeronix-conversations')
    }
  }, [conversations])

  const createNewConversation = () => {
    const newConversation = {
      id: uuidv4(),
      title: `Conversation ${conversations.length + 1}`,
      messages: [
        {
          id: Date.now(),
          from: 'bot',
          text: 'Hello! I\'m your Aeronix AI assistant. How can I help you today?',
          timestamp: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    }

    setConversations(prev => [newConversation, ...prev])
    setActiveConversationId(newConversation.id)
    
    // Close sidebar on mobile after creating new conversation
    if (isMobile) {
      setIsSidebarOpen(false)
    }
  }

  const selectConversation = (id) => {
    setActiveConversationId(id)
    
    // Close sidebar on mobile after selecting conversation
    if (isMobile) {
      setIsSidebarOpen(false)
    }
  }

  const deleteConversation = (id) => {
    const updatedConversations = conversations.filter(conv => conv.id !== id)
    setConversations(updatedConversations)

    // If we deleted the active conversation, select the first remaining one or clear selection
    if (activeConversationId === id) {
      if (updatedConversations.length > 0) {
        setActiveConversationId(updatedConversations[0].id)
      } else {
        setActiveConversationId(null)
      }
    }
  }

  const updateConversation = (id, messages) => {
    setConversations(prev => prev.map(conv => {
      if (conv.id === id) {
        // Update title based on first user message if it's still the default
        let title = conv.title
        if (title.startsWith('Conversation ') && messages.length > 1) {
          const firstUserMessage = messages.find(msg => msg.from === 'user')
          if (firstUserMessage) {
            title = firstUserMessage.text.slice(0, 30) + (firstUserMessage.text.length > 30 ? '...' : '')
          }
        }

        return {
          ...conv,
          messages,
          title,
          updatedAt: new Date().toISOString()
        }
      }
      return conv
    }))
  }

  const toggleSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(!isSidebarOpen)
    } else {
      setIsSidebarCollapsed(!isSidebarCollapsed)
    }
  }

  const activeConversation = conversations.find(conv => conv.id === activeConversationId)

  return (
    <div className={`app-root ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <div className={`sidebar ${isMobile && isSidebarOpen ? 'open' : ''} ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <Sidebar
          conversations={conversations}
          activeConversation={activeConversationId}
          onNewChat={createNewConversation}
          onSelectConversation={selectConversation}
          onDeleteConversation={deleteConversation}
          onToggleSidebar={toggleSidebar}
          isCollapsed={isSidebarCollapsed}
        />
      </div>
      
      {/* Mobile overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            backdropFilter: 'blur(4px)'
          }}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      <div className="main-area">
        <Navbar 
          onToggleSidebar={toggleSidebar}
          isMobile={isMobile}
        />
        <ChatWindow
          conversation={activeConversation}
          onUpdateConversation={updateConversation}
        />
      </div>
    </div>
  )
}
