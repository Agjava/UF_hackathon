import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPlus, FiMessageSquare, FiTrash2, FiEdit3, FiHome, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

export default function Sidebar({ conversations, activeConversation, onNewChat, onSelectConversation, onDeleteConversation, onToggleSidebar, isCollapsed }) {
  const [hoveredId, setHoveredId] = useState(null)

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="brand">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiMessageSquare size={24} />
          {!isCollapsed && <span>Aeronix AI</span>}
        </div>
      </div>
      
      <nav className="nav-list">
        <button className="new-chat" onClick={onNewChat}>
          <FiPlus size={16} />
          {!isCollapsed && <span>New Conversation</span>}
        </button>
        
        <ul>
          {conversations.map(conv => (
            <li 
              key={conv.id} 
              className={activeConversation === conv.id ? 'active' : ''}
              onClick={() => onSelectConversation(conv.id)}
              onMouseEnter={() => setHoveredId(conv.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                position: 'relative'
              }}
            >
              <span style={{ 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'nowrap',
                flex: 1 
              }}>
                {isCollapsed ? conv.title.charAt(0) : conv.title}
              </span>
              
              {hoveredId === conv.id && !isCollapsed && (
                <div style={{ 
                  display: 'flex', 
                  gap: '4px',
                  opacity: hoveredId === conv.id ? 1 : 0,
                  transition: 'opacity 0.2s ease'
                }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      // Handle rename - you can implement this
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '2px',
                      borderRadius: '4px'
                    }}
                  >
                    <FiEdit3 size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteConversation(conv.id)
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '2px',
                      borderRadius: '4px'
                    }}
                  >
                    <FiTrash2 size={12} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <Link 
          to="/" 
          className="back-home-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--aeronix-dark-teal)',
            textDecoration: 'none',
            padding: '12px 16px',
            borderRadius: '8px',
            background: 'var(--aeronix-light-gray)',
            border: '1px solid var(--border-subtle)',
            transition: 'all 0.3s ease',
            marginBottom: '16px'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'var(--aeronix-dark-teal)'
            e.target.style.color = 'var(--aeronix-white)'
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'var(--aeronix-light-gray)'
            e.target.style.color = 'var(--aeronix-dark-teal)'
          }}
        >
          <FiHome size={16} />
          {!isCollapsed && <span>Back to Home</span>}
        </Link>
        
        <button 
          className="sidebar-toggle"
          onClick={onToggleSidebar}
          style={{
            width: '100%',
            height: '40px',
            borderRadius: '8px',
            background: 'var(--aeronix-teal)',
            color: 'var(--aeronix-white)',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s ease',
            fontSize: '14px',
            fontWeight: '500'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'var(--aeronix-dark-teal)'
            e.target.style.transform = 'translateY(-1px)'
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'var(--aeronix-teal)'
            e.target.style.transform = 'translateY(0)'
          }}
        >
          {isCollapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
          {!isCollapsed && <span>Hide Sidebar</span>}
        </button>
      </div>
    </aside>
  )
}
 