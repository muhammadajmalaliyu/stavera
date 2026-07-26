import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  // Common fields
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['employer', 'worker', 'admin'], required: true },
  state: { type: String },
  city: { type: String },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  avatarUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },

  // Employer-specific
  organisationName: { type: String },
  organisationType: { type: String, enum: ['household', 'corporate', 'ngo', 'government', ''] },
  jobsPosted: { type: Number, default: 0 },
  plan: { type: String, enum: ['basic', 'premium', 'corporate'], default: 'basic' },

  // Worker-specific
  primarySkill: { type: String },
  skills: [{ type: String }],
  experienceYears: { type: Number },
  availability: { type: String, enum: ['full-time', 'part-time', 'live-in', 'flexible', ''] },
  workType: { type: String, enum: ['home', 'office', 'both', ''] },
  expectedSalary: { type: Number },
  nin: { type: String, select: false }, // never returned in queries
  ninVerified: { type: Boolean, default: false },
  backgroundChecked: { type: Boolean, default: false },
  certifications: [{ title: String, issuedAt: Date, badge: String }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  totalPlacements: { type: Number, default: 0 },
  isPremium: { type: Boolean, default: false },
  googleId: { type: String, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  bio: { type: String, maxlength: 500 },
}, { timestamps: true })

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

// Don't return password in JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.nin
  return obj
}

export default mongoose.model('User', userSchema)
