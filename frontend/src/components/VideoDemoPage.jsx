import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCpu, FiArrowRight, FiPlay, FiExternalLink } from 'react-icons/fi'

export default function VideoDemoPage() {
  const [showEmbed, setShowEmbed] = useState(false)
  
  const youtubeVideoId = "RQ2URChsAT0"
  const youtubeUrl = `https://www.youtube.com/watch?v=${youtubeVideoId}`
  const embedUrl = `https://www.youtube.com/embed/${youtubeVideoId}`
  const thumbnailUrl = `https://img.youtube.com/vi/${youtubeVideoId}/maxresdefault.jpg`

  return (
    <div className="landing-page">
      {/* Top Navigation Bar */}
      <nav className="top-nav">
        <div className="nav-container">
          <div className="nav-brand">
            <FiCpu size={24} />
            <span>Aeronix AI</span>
          </div>
          <div className="nav-links">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/ai-generator" className="nav-link">AI Test Plan Generator</Link>
            <Link to="/video-demo" className="nav-link active">Video Demo</Link>
            <Link to="/chat" className="nav-link cta-link">Test Now</Link>
          </div>
        </div>
      </nav>

      {/* Video Demo Content */}
      <section className="page-hero">
        <div className="container">
          <h1>See It In Action</h1>
          <p>Watch how our AI Test Plan Generator analyzes PCB inputs and generates comprehensive test plans</p>
        </div>
      </section>

      {/* Video Section */}
      <section className="video-section">
        <div className="container">
          <div className="video-container">
            {!showEmbed ? (
              <div className="video-thumbnail-container">
                <div className="video-thumbnail" onClick={() => setShowEmbed(true)}>
                  <img 
                    src={thumbnailUrl} 
                    alt="AI Test Plan Generator Demo Video"
                    className="thumbnail-image"
                  />
                  <div className="play-overlay">
                    <div className="play-button">
                      <FiPlay size={48} />
                    </div>
                  </div>
                </div>
                <div className="video-actions">
                  <button 
                    className="btn-primary"
                    onClick={() => setShowEmbed(true)}
                  >
                    <FiPlay size={20} />
                    Play Video
                  </button>
                  <a 
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <FiExternalLink size={20} />
                    Watch on YouTube
                  </a>
                </div>
              </div>
            ) : (
              <div className="video-embed-container">
                <div className="video-embed">
                  <iframe
                    src={embedUrl}
                    title="AI Test Plan Generator Demo"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="video-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => setShowEmbed(false)}
                  >
                    Back to Thumbnail
                  </button>
                  <a 
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <FiExternalLink size={20} />
                    Open in YouTube
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* What You'll See Section */}
      <section className="demo-features">
        <div className="container">
          <h2>What You'll See in the Demo</h2>
          <div className="demo-grid">
            <div className="demo-item">
              <h3>File Upload</h3>
              <p>Watch how to upload schematics, netlists, and BOM files to the AI system</p>
            </div>
            <div className="demo-item">
              <h3>AI Analysis</h3>
              <p>See the AI analyze PCB components and identify testable elements</p>
            </div>
            <div className="demo-item">
              <h3>Test Plan Generation</h3>
              <p>Observe the generation of structured, executable test plans</p>
            </div>
            <div className="demo-item">
              <h3>Results Review</h3>
              <p>Review the generated test plans with setup procedures and pass/fail criteria</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
