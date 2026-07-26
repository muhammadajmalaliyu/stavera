import express from 'express'
import crypto from 'crypto'
import { body, validationResult } from 'express-validator'
import User from '../models/User.js'
import { generateToken, protect } from '../middleware/auth.js'

const router = express.Router()

// ─── REGISTER ─────────────────────────────────────
router.post('/register', [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['employer', 'worker']).withMessage('Role must be employer or worker'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })
  try {
    const { fullName, email, phone, password, role, ...rest } = req.body
    const existingUser = await User.findOne({ email })
    if (existingUser) return res.status(409).json({ success: false, message: 'An account with this email already exists' })
    const user = await User.create({ fullName, email, phone, password, role, ...rest })
    const token = generateToken(user._id)
    res.status(201).json({
      success: true, message: 'Account created successfully', token,
      user: { id: user._id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role, isVerified: user.isVerified, createdAt: user.createdAt },
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ success: false, message: 'Server error during registration' })
  }
})

// ─── LOGIN ────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }
    if (!user.isActive) return res.status(401).json({ success: false, message: 'Your account has been deactivated. Contact support.' })
    const token = generateToken(user._id)
    res.json({ success: true, message: 'Login successful', token, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, isVerified: user.isVerified } })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login' })
  }
})

// ─── GOOGLE OAUTH ─────────────────────────────────
router.post('/google', async (req, res) => {
  try {
    const { credential, role } = req.body
    if (!credential) return res.status(400).json({ success: false, message: 'Google credential required' })

    // Decode Google JWT (verify with Google)
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`)
    const googleUser = await response.json()

    if (googleUser.error) return res.status(401).json({ success: false, message: 'Invalid Google token' })
    if (!googleUser.email_verified) return res.status(401).json({ success: false, message: 'Google email not verified' })

    // Check if audience matches our client ID
    const clientId = process.env.GOOGLE_CLIENT_ID
    if (clientId && googleUser.aud !== clientId) {
      return res.status(401).json({ success: false, message: 'Invalid Google client' })
    }

    // Find or create user
    let user = await User.findOne({ email: googleUser.email })
    if (!user) {
      if (!role) return res.status(400).json({ success: false, message: 'Please specify your role (employer or worker)', needsRole: true })
      user = await User.create({
        fullName: googleUser.name,
        email: googleUser.email,
        phone: '',
        password: crypto.randomBytes(32).toString('hex'), // random password they won't use
        role,
        isVerified: true,
        googleId: googleUser.sub,
        avatarUrl: googleUser.picture,
      })
    }

    if (!user.isActive) return res.status(401).json({ success: false, message: 'Your account is deactivated.' })

    const token = generateToken(user._id)
    res.json({
      success: true, message: 'Google login successful', token,
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, isVerified: user.isVerified, avatarUrl: user.avatarUrl }
    })
  } catch (error) {
    console.error('Google auth error:', error)
    res.status(500).json({ success: false, message: 'Google authentication failed' })
  }
})

// ─── FORGOT PASSWORD ──────────────────────────────
router.post('/forgot-password', [
  body('email').isEmail().withMessage('Valid email is required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })
  try {
    const user = await User.findOne({ email: req.body.email })
    // Always return success to prevent email enumeration
    if (!user) return res.json({ success: true, message: 'If an account exists, a reset link has been sent.' })

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex')

    user.passwordResetToken = resetTokenHash
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000 // 1 hour
    await user.save({ validateBeforeSave: false })

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`

    // Send email via nodemailer if configured
    try {
      const nodemailer = await import('nodemailer')
      const transporter = nodemailer.default.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      })

      await transporter.sendMail({
        from: `Stavera <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'Stavera — Password Reset Request',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
            <div style="background:#4F46E5;padding:20px;border-radius:12px 12px 0 0;text-align:center;">
              <h1 style="color:white;margin:0;font-size:24px;">Stavera</h1>
              <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:13px;">Trusted Staff for Every Space</p>
            </div>
            <div style="background:#F8F9FF;padding:32px;border-radius:0 0 12px 12px;">
              <h2 style="color:#0D0D0D;margin-top:0;">Reset Your Password</h2>
              <p style="color:#666;line-height:1.7;">Hi ${user.fullName},</p>
              <p style="color:#666;line-height:1.7;">We received a request to reset the password for your Stavera account. Click the button below to set a new password:</p>
              <div style="text-align:center;margin:28px 0;">
                <a href="${resetUrl}" style="background:#4F46E5;color:white;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:16px;display:inline-block;">
                  Reset My Password
                </a>
              </div>
              <p style="color:#999;font-size:13px;line-height:1.6;">This link expires in <strong>1 hour</strong>. If you did not request a password reset, please ignore this email — your account is safe.</p>
              <p style="color:#999;font-size:12px;margin-top:24px;border-top:1px solid #E5E7EB;padding-top:16px;">
                If the button doesn't work, copy and paste this link into your browser:<br/>
                <a href="${resetUrl}" style="color:#4F46E5;word-break:break-all;">${resetUrl}</a>
              </p>
            </div>
            <p style="text-align:center;color:#CCC;font-size:12px;margin-top:20px;">© 2025 Stavera Technologies · Ota, Ogun State, Nigeria</p>
          </div>
        `
      })
      console.log(`📧 Password reset email sent to ${user.email}`)
    } catch (emailError) {
      console.error('Email send failed:', emailError.message)
      // Still return success — log the reset URL for manual use
      console.log(`🔗 Reset URL (manual): ${resetUrl}`)
    }

    res.json({ success: true, message: 'If an account exists with that email, a reset link has been sent. Check your inbox.' })
  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── RESET PASSWORD ───────────────────────────────
router.post('/reset-password/:token', [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })
  try {
    const tokenHash = crypto.createHash('sha256').update(req.params.token).digest('hex')
    const user = await User.findOne({
      passwordResetToken: tokenHash,
      passwordResetExpires: { $gt: Date.now() }
    })
    if (!user) return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired. Please request a new one.' })

    user.password = req.body.password
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save()

    const token = generateToken(user._id)
    res.json({ success: true, message: 'Password reset successfully. You are now logged in.', token, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role } })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

// ─── GET CURRENT USER ────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user })
})

// ─── CHANGE PASSWORD ─────────────────────────────
router.put('/change-password', protect, [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })
  try {
    const user = await User.findById(req.user._id).select('+password')
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' })
    }
    user.password = req.body.newPassword
    await user.save()
    res.json({ success: true, message: 'Password updated successfully' })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' })
  }
})

export default router
