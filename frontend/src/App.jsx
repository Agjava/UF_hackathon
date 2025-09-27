import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './components/LandingPage'
import AIGeneratorPage from './components/AIGeneratorPage'
import VideoDemoPage from './components/VideoDemoPage'
import ChatLayout from './components/ChatLayout'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ai-generator" element={<AIGeneratorPage />} />
        <Route path="/video-demo" element={<VideoDemoPage />} />
        <Route path="/chat" element={<ChatLayout />} />
      </Routes>
    </Router>
  )
}
