import React from 'react'
import { FiMenu } from 'react-icons/fi'

export default function Navbar({ onToggleSidebar, isMobile }) {
  return (
    <header className="navbar">
      <div className="nav-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {isMobile && (
          <button 
            onClick={onToggleSidebar}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--aeronix-dark-teal)',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <FiMenu size={20} />
          </button>
        )}
        <span>Aeronix AI Assistant</span>
      </div>
      
      <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          color: 'var(--text-secondary)',
          fontSize: '14px'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--accent-teal)',
            animation: 'pulse 2s infinite'
          }}></div>
          Online
        </div>
      </div>
      
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </header>
  )
}
