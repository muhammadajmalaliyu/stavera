import express from 'express'
import User from '../models/User.js'
import { protect, restrictTo } from '../middleware/auth.js'

const router = express.Router()

// In-memory store for now (replace with DB model later)
// We'll use a simple MongoDB collection via a quick schema
import mongoose from 'mongoose'

const staffRequestSchema = new mongoose.Schema({
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  employerName: String,
  employerEmail: String,
  employerPhone: String,
  workerName: String,
  workerSkill: String,
  workerId: String,
  message: String,
  status: { type: String, enum: ['pending','contacted','hired','closed'], default: 'pending' },
}, { timestamps: true })

const StaffRequest = mongoose.models.StaffRequest || mongoose.model('StaffRequest', staffRequestSchema)

// ── POST A STAFF REQUEST ──────────────────────────
router.post('/', async (req, res) => {
  try {
    const { workerName, workerSkill, workerId, message, employerName, employerEmail, employerPhone } = req.body

    if (!employerName || !employerEmail) {
      return res.status(400).json({ success: false, message: 'Your name and email are required' })
    }

    const request = await StaffRequest.create({
      employer: req.user?._id || null,
      employerName,
      employerEmail,
      employerPhone,
      workerName,
      workerSkill,
      workerId,
      message: message || `${employerName} is requesting ${workerName} for ${workerSkill} services.`,
    })

    console.log(`📩 New staff request: ${employerName} wants ${workerName} (${workerSkill})`)

    res.status(201).json({
      success: true,
      message: 'Your request has been submitted. Stavera will contact you within 2 hours.',
      request,
    })
  } catch (error) {
    console.error('Staff request error:', error)
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ── GET ALL REQUESTS (admin only) ─────────────────
router.get('/', protect, restrictTo('admin'), async (req, res) => {
  try {
    const requests = await StaffRequest.find()
      .populate('employer', 'fullName email phone organisationName')
      .sort('-createdAt')
      .limit(100)
    res.json({ success: true, requests, total: requests.length })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ── UPDATE REQUEST STATUS (admin only) ────────────
router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const request = await StaffRequest.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' })
    res.json({ success: true, request })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

export { StaffRequest }
export default router
