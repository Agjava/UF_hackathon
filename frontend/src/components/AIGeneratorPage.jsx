import React from 'react'
import { Link } from 'react-router-dom'
import { FiCpu, FiArrowRight, FiCheckCircle, FiTarget, FiShield, FiZap } from 'react-icons/fi'

export default function AIGeneratorPage() {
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
            <Link to="/ai-generator" className="nav-link active">AI Test Plan Generator</Link>
            <Link to="/video-demo" className="nav-link">Video Demo</Link>
            <Link to="/chat" className="nav-link cta-link">Test Now</Link>
          </div>
        </div>
      </nav>

      {/* AI Generator Content */}
      <section className="page-hero">
        <div className="container">
          <h1>AI Test Plan Generator Solution Goals</h1>
          <p>Comprehensive AI-powered test plan generation for mission-critical PCB analysis</p>
        </div>
      </section>

      {/* Solution Goals */}
      <section className="goals-section">
        <div className="container">
          <div className="goals-grid">
            <div className="goal-card">
              <div className="goal-number">1</div>
              <h3>Understand PCB Design Inputs</h3>
              <p>Parse through schematics, netlists, component data, and requirement documents. Identify key testable elements: power rails, ICs, communication buses, and critical components.</p>
            </div>
            <div className="goal-card">
              <div className="goal-number">2</div>
              <h3>Generate Structured Test Plans</h3>
              <p>Output clear, executable test cases in human-readable format. Include setup procedures, expected behavior, measurement points, and pass/fail criteria.</p>
            </div>
            <div className="goal-card">
              <div className="goal-number">3</div>
              <h3>Adapt to Different Board Types</h3>
              <p>Handle variations in complexity, board size, and components. Support analog, digital, and mixed-signal systems with appropriate test strategies.</p>
            </div>
            <div className="goal-card">
              <div className="goal-number">4</div>
              <h3>Ensure Comprehensive Test Coverage</h3>
              <p>Prioritize critical paths and high-risk components. Include edge cases, boundary conditions, and fail-safes for mission-critical applications.</p>
            </div>
            <div className="goal-card">
              <div className="goal-number">5</div>
              <h3>Explainable and Reviewable</h3>
              <p>Allow for engineer review and modification. Include explanations for the process used in design solution and reasoning behind test recommendations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Approach */}
      <section className="approach-section">
        <div className="container">
          <h2>Core Approach</h2>
          <div className="approach-content">
            <div className="approach-item">
              <h3>Goal</h3>
              <p>Develop a model workflow able to accurately analyze a netlist and BOM to produce a comprehensive test plan.</p>
            </div>
            <div className="approach-item">
              <h3>Tooling</h3>
              <ul>
                <li>Cloud-sourced GPT/Gemini, or Copilot via UF modeling architecture</li>
                <li>Alternative, student-driven model approaches (local hosting, etc.)</li>
                <li>Python libraries like LangChain/NeMo, Pydantic, and PCB Tools</li>
              </ul>
            </div>
            <div className="approach-item">
              <h3>Baseline</h3>
              <ul>
                <li>Cloud-sourced LLM</li>
                <li>Robust system prompt</li>
                <li>Automated workflow using tool's API, driven through command line</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* End Application Ideas */}
      <section className="ideas-section">
        <div className="container">
          <h2>End Application Ideas</h2>
          <div className="ideas-content">
            <div className="ideas-text">
              <h3>Goal</h3>
              <p>Develop an end application that engineers can interface with, expanding on your core CLI tool.</p>
              
              <h3>Idea</h3>
              <p>The CLI tool is a strong first cut. How can you develop and iterate upon it further to improve your end user's experience?</p>
            </div>
            <div className="improvement-ideas">
              <h3>General Improvement Ideas</h3>
              <div className="idea-cards">
                <div className="idea-card">
                  <h4>RAG/Libraries</h4>
                  <p>Users only need to upload files once, chunked files are stored in a vector database</p>
                </div>
                <div className="idea-card">
                  <h4>Agentic Modeling</h4>
                  <p>Multi-model architecture, or add the ability to web search for data sheets</p>
                </div>
                <div className="idea-card">
                  <h4>Image Generation</h4>
                  <p>Can your model generate images corresponding to steps within the test plan?</p>
                </div>
                <div className="idea-card">
                  <h4>Frontend</h4>
                  <p>Node.js integration with something like Flask or FastAPI to make your user experience brighter</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
