import express from 'express'
import https from 'https'

const router = express.Router()

router.post('/chat', async (req, res) => {
  const { messages } = req.body
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ success: false, message: 'Messages array required' })
  }

  // Check API key exists
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('❌ ANTHROPIC_API_KEY is missing from .env')
    return res.status(500).json({ success: false, message: 'API key not configured' })
  }

  const payload = JSON.stringify({
    model: 'claude-sonnet-4-6',
    max_tokens: 500,
    system: `You are Vera, a warm and helpful AI assistant for Stavera — Nigeria's trusted platform for verified domestic and corporate staff. Stavera places nannies, cooks, cleaners, drivers, caregivers, gardeners, office assistants, and security staff with homes and businesses across Nigeria. Help users find the right staff or find work. Be warm, brief (under 80 words), and use light Nigerian expressions naturally. Always end with a helpful next step.`,
    messages: messages.slice(-10).map(m => ({
      role: m.role === 'ai' ? 'assistant' : 'user',
      content: m.text || m.content || ''
    }))
  })

  const options = {
    hostname: 'api.anthropic.com',
    port: 443,
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(payload)
    }
  }

  console.log('📡 Calling Anthropic API for Vera...')

  const apiReq = https.request(options, (apiRes) => {
    let data = ''
    apiRes.on('data', chunk => { data += chunk })
    apiRes.on('end', () => {
      try {
        console.log('📩 Anthropic status:', apiRes.statusCode)
        const result = JSON.parse(data)

        // Log any errors from Anthropic
        if (result.error) {
          console.error('❌ Anthropic error:', result.error)
          return res.status(500).json({ success: false, message: result.error.message })
        }

        const reply = result.content?.[0]?.text || "I'm having a moment — please try again!"
        console.log('✅ Vera replied:', reply.substring(0, 60))
        res.json({ success: true, reply })
      } catch (err) {
        console.error('❌ Parse error:', err.message)
        console.error('Raw response:', data.substring(0, 300))
        res.status(500).json({ success: false, message: 'Error reading AI response' })
      }
    })
  })

  apiReq.on('error', (err) => {
    console.error('❌ Vera network error:', err.message)
    res.status(500).json({ success: false, message: 'Could not reach AI service' })
  })

  apiReq.write(payload)
  apiReq.end()
})

export default router
