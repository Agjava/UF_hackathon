import React from 'react';
import { Link } from 'react-router-dom';
import { FiCpu, FiArrowRight } from 'react-icons/fi';

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Top Navigation Bar (no changes needed here) */}
      <nav className="top-nav">
        <div className="nav-container">
          <div className="nav-brand">
            <FiCpu size={24} />
            <span>Aeronix AI</span>
          </div>
          <div className="nav-links">
            <Link to="/" className="nav-link active">Home</Link>
            <Link to="/ai-generator" className="nav-link">AI Test Plan Generator</Link>
            <Link to="/video-demo" className="nav-link">Video Demo</Link>
            <Link to="/chat" className="nav-link cta-link">Test Now</Link>
          </div>
        </div>
      </nav>

      {/* --- FIXED HERO SECTION --- */}
      <section className="hero-section">
        <div className="container">
          {/* 'hero-content' is now the grid container for the text and visual */}
          <div className="hero-content">
            
            {/* 1. Text content is now wrapped in a 'hero-text' div */}
            <div className="hero-text">
              <h1>AI Test Plan Generator for PCB Analysis</h1>
              <p className="hero-subtitle">
                Automatically Generate Comprehensive Test Plans from Netlists, BOMs, and Schematics
              </p>
              <p className="hero-description">
                Our AI-powered system analyzes PCB design inputs to produce structured, executable test plans with clear setup procedures, measurement points, and pass/fail criteria for mission-critical electronics.
              </p>
              <div className="hero-buttons">
                <Link to="/chat" className="btn-primary">
                  <FiCpu size={20} />
                  <span>Test AI Generator</span>
                  <FiArrowRight size={16} />
                </Link>
              </div>
            </div>
            
            {/* 2. Visual diagram is now the second item in the grid */}
            <div className="hero-visual">
              <div className="ai-visualization">
                <div className="input-funnel">
                  <div className="input-circles">
                    <div className="input-circle">Schematics</div>
                    <div className="input-circle">Netlists</div>
                    <div className="input-circle">BOM Files</div>
                  </div>
                  <div className="funnel-arrow">↓</div>
                  <div className="output-box">
                    <FiCpu size={32} />
                    <span>AI Test Plan Generator</span>
                  </div>
                  <div className="funnel-arrow">↓</div>
                  <div className="result-box">
                    <span>✓</span>
                    <span>Structured Test Plan</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      {/* --- END OF FIX --- */}


      {/* Simple Features Section */}
      <section className="features-section">
        <div className="container">
          <h2>Why Choose Our AI Test Plan Generator?</h2>
          <div className="features-grid">
            <div className="feature-item">
              <h3>Intelligent Analysis</h3>
              <p>Parse schematics, netlists, and BOMs to identify testable elements</p>
            </div>
            <div className="feature-item">
              <h3>Structured Output</h3>
              <p>Generate clear, executable test cases with setup and pass/fail criteria</p>
            </div>
            <div className="feature-item">
              <h3>Mission-Critical Ready</h3>
              <p>Designed for aerospace and defense electronics applications</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}