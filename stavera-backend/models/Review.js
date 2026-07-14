import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, maxlength: 600 },
  categories: {
    punctuality: { type: Number, min: 1, max: 5 },
    professionalism: { type: Number, min: 1, max: 5 },
    quality: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
  },
}, { timestamps: true })

// After saving a review, update the worker's average rating
reviewSchema.post('save', async function () {
  const Review = this.constructor
  const User = mongoose.model('User')
  const stats = await Review.aggregate([
    { $match: { worker: this.worker } },
    { $group: { _id: '$worker', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  if (stats.length > 0) {
    await User.findByIdAndUpdate(this.worker, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].count,
    })
  }
})

export default mongoose.model('Review', reviewSchema)
