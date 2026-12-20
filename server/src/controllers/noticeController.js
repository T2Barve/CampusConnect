import Notice from '../models/Notice.js'

export async function listNotices(req, res) {
  const notices = await Notice.find().populate('publishedBy', 'name').sort({ createdAt: -1 })
  res.json({ success: true, data: notices })
}

export async function createNotice(req, res) {
  const { title, content, category } = req.body
  const notice = await Notice.create({ title, content, category, publishedBy: req.user.id })
  res.status(201).json({ success: true, data: notice })
}

export async function updateNotice(req, res) {
  const updates = Object.fromEntries(['title', 'content', 'category'].filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]))
  const notice = await Notice.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
  if (!notice) return res.status(404).json({ success: false, message: 'Notice not found.' })
  res.json({ success: true, data: notice })
}

export async function deleteNotice(req, res) {
  const notice = await Notice.findByIdAndDelete(req.params.id)
  if (!notice) return res.status(404).json({ success: false, message: 'Notice not found.' })
  res.json({ success: true, message: 'Notice deleted.' })
}
