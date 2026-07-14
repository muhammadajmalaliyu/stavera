import express from 'express'
import User from '../models/User.js'
import Review from '../models/Review.js'
import { protect, restrictTo } from '../middleware/auth.js'

const router = express.Router()

// ─── GET ALL WORKERS (public, with filters) ───────
router.get('/', async (req, res) => {
  try {
    const { skill, state, city, availability, workType, minRating, maxSalary, page = 1, limit = 12, sort = '-rating' } = req.query
    const filter = { role: 'worker', isActive: true } // show all active workers, verified first

    if (skill) filter.primarySkill = { $regex: skill, $options: 'i' }
    if (state) filter.state = { $regex: state, $options: 'i' }
    if (city) filter.city = { $regex: city, $options: 'i' }
    if (availability) filter.availability = availability
    if (workType) filter.workType = { $in: [workType, 'both'] }
    if (minRating) filter.rating = { $gte: Number(minRating) }
    if (maxSalary) filter.expectedSalary = { $lte: Number(maxSalary) }

    const skip = (Number(page) - 1) * Number(limit)
    const [workers, total] = await Promise.all([
      User.find(filter).select('-password -nin').sort('-ninVerified -rating -createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ])

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      workers,
    })
  } catch (error) {
    console.error('Get workers error:', error)
    res.status(500).json({ success: false, message: 'Server error fetching workers' })
  }
})

// ─── GET SINGLE WORKER (public) ───────────────────
router.get('/:id', async (req, res) => {
  try {
    const worker = await User.findOne({ _id: req.params.id, role: 'worker', isActive: true }).select('-password -nin')
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' })

    const reviews = await Review.find({ worker: req.params.id })
      .populate('employer', 'fullName organisationName avatarUrl')
      .sort('-createdAt').limit(10)

    res.json({ success: true, worker, reviews })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── UPDATE WORKER PROFILE (protected) ────────────
router.put('/profile', protect, restrictTo('worker'), async (req, res) => {
  try {
    const allowedFields = ['fullName', 'phone', 'state', 'city', 'primarySkill', 'skills',
      'experienceYears', 'availability', 'workType', 'expectedSalary', 'bio', 'avatarUrl']
    const updates = {}
    allowedFields.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field] })

    const worker = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password -nin')
    res.json({ success: true, message: 'Profile updated', worker })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error updating profile' })
  }
})

// ─── SUBMIT NIN FOR VERIFICATION (protected) ──────
router.post('/verify-nin', protect, restrictTo('worker'), async (req, res) => {
  try {
    const { nin } = req.body
    if (!nin || nin.length !== 11) return res.status(400).json({ success: false, message: 'NIN must be exactly 11 digits' })

    await User.findByIdAndUpdate(req.user._id, { nin, ninVerified: false })
    // In production: trigger NIN verification via NIMC API here
    res.json({ success: true, message: 'NIN submitted. Verification will complete within 48 hours.' })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── ADD REVIEW (employer only) ───────────────────
router.post('/:id/reviews', protect, restrictTo('employer'), async (req, res) => {
  try {
    const { rating, comment, categories } = req.body
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' })

    const existing = await Review.findOne({ employer: req.user._id, worker: req.params.id })
    if (existing) return res.status(400).json({ success: false, message: 'You have already reviewed this worker' })

    const review = await Review.create({ employer: req.user._id, worker: req.params.id, rating, comment, categories })
    await review.populate('employer', 'fullName organisationName avatarUrl')

    res.status(201).json({ success: true, message: 'Review submitted', review })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error submitting review' })
  }
})

export default router

// ── UPDATE WORKER PROFILE (bio, skills etc) ───────
router.put('/profile/update', protect, restrictTo('worker'), async (req, res) => {
  try {
    const allowed = ['bio', 'skills', 'expectedSalary', 'availability', 'workType', 'city', 'state', 'primarySkill']
    const updates = {}
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f] })
    const worker = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password -nin')
    res.json({ success: true, message: 'Profile updated', worker })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ── SAVE TRAINING PROGRESS ────────────────────────
router.post('/training/complete', protect, restrictTo('worker'), async (req, res) => {
  try {
    const { courseId, courseTitle, badge } = req.body
    if (!courseId || !courseTitle) return res.status(400).json({ success: false, message: 'Course info required' })

    const worker = await User.findById(req.user._id)
    const alreadyDone = worker.certifications?.some(c => c.title === courseTitle)
    if (alreadyDone) return res.json({ success: true, message: 'Already completed', alreadyDone: true })

    worker.certifications = worker.certifications || []
    worker.certifications.push({ title: courseTitle, issuedAt: new Date(), badge })
    await worker.save()

    res.json({ success: true, message: `🎓 ${courseTitle} completed! Badge earned.`, certifications: worker.certifications })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ── GET MY TRAINING STATUS ────────────────────────
router.get('/training/mine', protect, restrictTo('worker'), async (req, res) => {
  try {
    const worker = await User.findById(req.user._id).select('certifications')
    res.json({ success: true, certifications: worker.certifications || [] })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})
