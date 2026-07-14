import express from 'express'
import { body, validationResult } from 'express-validator'
import Job from '../models/Job.js'
import { protect, restrictTo } from '../middleware/auth.js'

const router = express.Router()

// ─── GET ALL OPEN JOBS (public) ───────────────────
router.get('/', async (req, res) => {
  try {
    const { role, state, workType, availability, page = 1, limit = 10 } = req.query
    const filter = { status: 'open' }
    if (role) filter.role = { $regex: role, $options: 'i' }
    if (state) filter['location.state'] = { $regex: state, $options: 'i' }
    if (workType) filter.workType = workType
    if (availability) filter.availability = availability

    const skip = (Number(page) - 1) * Number(limit)
    const [jobs, total] = await Promise.all([
      Job.find(filter).populate('employer', 'fullName organisationName city').sort('-createdAt').skip(skip).limit(Number(limit)),
      Job.countDocuments(filter),
    ])
    res.json({ success: true, total, pages: Math.ceil(total / Number(limit)), currentPage: Number(page), jobs })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── GET SINGLE JOB ───────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'fullName organisationName city state avatarUrl')
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' })
    await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } })
    res.json({ success: true, job })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── POST A JOB (employer only) ───────────────────
router.post('/', protect, restrictTo('employer'), [
  body('title').notEmpty().withMessage('Job title is required'),
  body('role').notEmpty().withMessage('Role is required'),
  body('workType').isIn(['home', 'office']).withMessage('Work type must be home or office'),
  body('location.state').notEmpty().withMessage('State is required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })

  try {
    const job = await Job.create({ ...req.body, employer: req.user._id })
    await job.populate('employer', 'fullName organisationName city')
    res.status(201).json({ success: true, message: 'Job posted successfully', job })
  } catch (error) {
    console.error('Post job error:', error)
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── UPDATE JOB (employer, own job only) ──────────
router.put('/:id', protect, restrictTo('employer'), async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, employer: req.user._id })
    if (!job) return res.status(404).json({ success: false, message: 'Job not found or not yours to edit' })
    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    res.json({ success: true, message: 'Job updated', job: updated })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── DELETE JOB ───────────────────────────────────
router.delete('/:id', protect, restrictTo('employer'), async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user._id })
    if (!job) return res.status(404).json({ success: false, message: 'Job not found or not yours to delete' })
    res.json({ success: true, message: 'Job deleted successfully' })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── APPLY TO JOB (worker only) ───────────────────
router.post('/:id/apply', protect, restrictTo('worker'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' })
    if (job.status !== 'open') return res.status(400).json({ success: false, message: 'This job is no longer accepting applications' })

    const alreadyApplied = job.applications.some(a => a.worker.toString() === req.user._id.toString())
    if (alreadyApplied) return res.status(400).json({ success: false, message: 'You have already applied to this job' })

    job.applications.push({ worker: req.user._id, message: req.body.message || '' })
    await job.save()
    res.json({ success: true, message: 'Application submitted successfully' })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── GET MY JOBS (employer) ───────────────────────
router.get('/employer/my-jobs', protect, restrictTo('employer'), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort('-createdAt')
      .populate('applications.worker', 'fullName primarySkill state rating avatarUrl')
    res.json({ success: true, jobs })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── GET MY APPLICATIONS (worker) ─────────────────
router.get('/worker/my-applications', protect, restrictTo('worker'), async (req, res) => {
  try {
    const jobs = await Job.find({ 'applications.worker': req.user._id })
      .populate('employer', 'fullName organisationName city').sort('-createdAt')

    const applications = jobs.map(job => {
      const app = job.applications.find(a => a.worker.toString() === req.user._id.toString())
      return { job: { _id: job._id, title: job.title, role: job.role, employer: job.employer, location: job.location }, application: app }
    })
    res.json({ success: true, applications })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

export default router
