import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema({
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  role: { type: String, required: true },
  workType: { type: String, enum: ['home', 'office'], required: true },
  description: { type: String },
  requirements: [{ type: String }],
  location: {
    state: { type: String, required: true },
    city: { type: String },
    area: { type: String },
  },
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  availability: { type: String, enum: ['full-time', 'part-time', 'live-in', 'temporary', 'flexible'] },
  genderPreference: { type: String, enum: ['any', 'male', 'female'], default: 'any' },
  languagePreference: { type: String },
  status: { type: String, enum: ['open', 'filled', 'closed', 'paused'], default: 'open' },
  applications: [{
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'shortlisted', 'hired', 'rejected'], default: 'pending' },
    message: { type: String },
  }],
  hiredWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  views: { type: Number, default: 0 },
}, { timestamps: true })

jobSchema.index({ 'location.state': 1, role: 1, status: 1 })

export default mongoose.model('Job', jobSchema)
