import mongoose from 'mongoose'

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  content: { type: String, required: true, trim: true },
  category: { type: String, trim: true, default: 'General', maxlength: 60 },
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

export default mongoose.model('Notice', noticeSchema)
