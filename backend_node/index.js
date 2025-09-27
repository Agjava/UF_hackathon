const express = require('express')
const cors = require('cors')

const app = express()

// Enable CORS for all origins
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true
}))

app.use(express.json())

// Enhanced chat endpoint with better responses
app.post('/api/chat', (req, res) => {
  const { message } = req.body
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' })
  }

  // Simulate processing time
  setTimeout(() => {
    // Generate more intelligent responses based on message content
    let reply = generateResponse(message)
    
    res.json({ 
      reply,
      timestamp: new Date().toISOString(),
      backend: 'Node.js'
    })
  }, 500 + Math.random() * 1000) // Random delay between 0.5-1.5 seconds
})

function generateResponse(message) {
  const lowerMessage = message.toLowerCase()
  
  // Aeronix-themed responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return "Hello! I'm your Aeronix AI assistant. I'm here to help with mission-critical communications and tactical solutions. What can I assist you with today?"
  }
  
  if (lowerMessage.includes('aeronix')) {
    return "Aeronix specializes in C6ISR technologies from ocean to orbit. We provide secure communications, software-defined radios, custom cryptography, and rugged Ethernet switches for tactical operations. How can I help you learn more?"
  }
  
  if (lowerMessage.includes('tactical') || lowerMessage.includes('military')) {
    return "Our tactical solutions include FireLync data links, VMF/MIL-STD-188-220 systems, and advanced electronic support measures. These technologies ensure secure, reliable communications in extreme conditions."
  }
  
  if (lowerMessage.includes('crypto') || lowerMessage.includes('security')) {
    return "Our cryptographic solutions are engineered for defense and aerospace missions, meeting NSA modernization standards. They run on high-speed, reprogrammable platforms ensuring secure, interoperable communications."
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
    return "I can assist you with information about Aeronix's mission-critical solutions, including rugged Ethernet, tactical data links, radio communications, cryptographic systems, and electronic support measures. What specific area interests you?"
  }
  
  if (lowerMessage.includes('thank')) {
    return "You're welcome! I'm always here to help with your mission-critical technology needs. Feel free to ask about any of our specialized solutions."
  }
  
  // Default intelligent response
  const responses = [
    `I understand you're asking about "${message}". As your Aeronix AI assistant, I'm designed to help with mission-critical technology solutions. Could you provide more specific details about what you need?`,
    `That's an interesting question about "${message}". In the context of tactical communications and defense technology, let me help you find the right solution. What specific capabilities are you looking for?`,
    `Regarding "${message}" - our expertise spans rugged networking, secure communications, and tactical data systems. How can I direct you to the most relevant information?`,
    `I see you're interested in "${message}". From a mission systems perspective, we offer comprehensive solutions across multiple domains. What's your primary operational requirement?`
  ]
  
  return responses[Math.floor(Math.random() * responses.length)]
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    backend: 'Node.js',
    timestamp: new Date().toISOString()
  })
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error)
  res.status(500).json({ 
    error: 'Internal server error',
    backend: 'Node.js'
  })
})

const port = process.env.PORT || 3001
app.listen(port, () => {
  console.log(`🚀 Aeronix Node.js backend listening on port ${port}`)
  console.log(`📡 Ready for mission-critical communications`)
})
