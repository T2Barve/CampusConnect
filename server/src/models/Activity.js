import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true },
  coordinator: { type: String, required: true, trim: true, maxlength: 120 },
  schedule: { type: String, required: true, trim: true, maxlength: 200 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

export default mongoose.model('Activity', activitySchema)
