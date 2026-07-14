import express from 'express'
import https from 'https'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// ─── VERIFY PAYSTACK PAYMENT ──────────────────────
// Called after Paystack callback to confirm the transaction server-side
router.post('/verify', protect, async (req, res) => {
  const { reference } = req.body
  if (!reference) return res.status(400).json({ success: false, message: 'Payment reference is required' })

  const options = {
    hostname: 'api.paystack.co',
    port: 443,
    path: `/transaction/verify/${encodeURIComponent(reference)}`,
    method: 'GET',
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  }

  const paystackReq = https.request(options, paystackRes => {
    let data = ''
    paystackRes.on('data', chunk => { data += chunk })
    paystackRes.on('end', async () => {
      try {
        const result = JSON.parse(data)
        if (!result.status || result.data.status !== 'success') {
          return res.status(400).json({ success: false, message: 'Payment not successful or not found' })
        }

        const { amount, metadata, customer } = result.data
        const plan = metadata?.custom_fields?.find(f => f.variable_name === 'plan')?.value || ''

        // Upgrade user plan based on amount paid
        let planUpdate = {}
        if (amount >= 4500000) planUpdate = { plan: 'corporate' }        // ₦45,000
        else if (amount >= 500000) planUpdate = { plan: 'premium' }       // ₦5,000
        else if (amount >= 200000) planUpdate = { isPremium: true }        // ₦2,000 (worker badge)

        await User.findByIdAndUpdate(req.user._id, planUpdate)

        res.json({
          success: true,
          message: 'Payment verified and account upgraded',
          reference,
          amount: amount / 100,
          plan,
          email: customer.email,
        })
      } catch (parseError) {
        res.status(500).json({ success: false, message: 'Error parsing Paystack response' })
      }
    })
  })

  paystackReq.on('error', error => {
    console.error('Paystack verify error:', error)
    res.status(500).json({ success: false, message: 'Error communicating with Paystack' })
  })

  paystackReq.end()
})

// ─── PAYSTACK WEBHOOK ─────────────────────────────
// Register this URL in your Paystack dashboard: POST /api/payments/webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const crypto = await import('crypto')
  const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest('hex')

  if (hash !== req.headers['x-paystack-signature']) {
    return res.status(401).json({ message: 'Invalid signature' })
  }

  const event = req.body
  console.log('Paystack webhook event:', event.event)

  if (event.event === 'charge.success') {
    const { amount, metadata } = event.data
    // Handle successful charge — upgrade user plan here if needed
    console.log('Charge success for:', metadata)
  }

  res.sendStatus(200)
})

// ─── GET PAYMENT HISTORY ──────────────────────────
router.get('/history', protect, async (req, res) => {
  // In production: query your payment records from DB
  res.json({
    success: true,
    transactions: [
      // Return payment history from your Payments collection
      // For now returning empty array — implement DB storage as needed
    ]
  })
})

export default router
