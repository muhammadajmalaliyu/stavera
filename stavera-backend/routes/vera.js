import express from 'express'
import https from 'https'

const router = express.Router()

router.post('/chat', async (req, res) => {
  const { messages } = req.body
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ success: false, message: 'Messages array required' })
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY missing from .env')
    return res.status(500).json({success: false, message: 'API key not configured'});
  }

  const formattedMessages = messages.slice(-10).map(m=>({
    role: m.role === 'ai' ? 'assistant': 'user',
    content: String(m.text || m.content || '')
  }))

  const payload = JSON.stringify({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    system: `You are Vera, a warm and helpful AI assistant for Stavera — Nigeria's trusted platform for verified domestic and corporate staff. Stavera places nannies, cooks, cleaners, drivers, caregivers, gardeners, office assistants, and security staff with homes and businesses across Nigeria. Help users — employers and workers alike — navigate Stavera. For employers: understand their need, suggest the right worker category, give realistic Naira salary ranges. For workers: explain how to register, get verified (NIN required), earn certification badges, and get hired. Be conversational, warm, and brief (under 80 words). Use light Nigerian expressions naturally (e.g. "No wahala!"). Always end with a helpful next step.`,
    messages: formattedMessages // send last 10 messages max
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

  const apiReq = https.request(options, (apiRes) => {
    let data = ''
    apiRes.on('data', chunk => { data += chunk })
    apiRes.on('end', () => {
      try {
        const result = JSON.parse(data)
        console.log('Anthropic status:', apiRes.statusCode)
        if (result.error) {
          console.error('Anthropic error:', JSON.stringify(result.error))
          return  res.json({success: false, message: result.error.message});
        }
        const reply = result.content?.[0].text
        if (!reply) {
          console.error('No reply in result:', JSON.stringify(result))
          return  res.json({success: false, message: 'Empty response from AI'});
        }
        console.log('Vera replied OK')
         res.json({success: true, reply});
      } catch (err) {
        console.error('Parse error:', err.message, 'Raw:', data)
        res.status(500).json({ success: false, message: 'Network error' })
      }
    })
  })

  apiReq.on('error', (err) => {
    console.error('Network error:', err.message)
    res.status(500).json({ success: false, message: 'Network error' })
  })

  apiReq.write(payload)
  apiReq.end()
})

export default router
