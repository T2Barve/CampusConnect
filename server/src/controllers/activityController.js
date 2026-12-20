import Activity from '../models/Activity.js'

export async function listActivities(req, res) {
  const activities = await Activity.find().populate('createdBy', 'name').sort({ title: 1 })
  res.json({ success: true, data: activities })
}

export async function createActivity(req, res) {
  const { title, description, coordinator, schedule } = req.body
  const activity = await Activity.create({ title, description, coordinator, schedule, createdBy: req.user.id })
  res.status(201).json({ success: true, data: activity })
}

export async function updateActivity(req, res) {
  const updates = Object.fromEntries(['title', 'description', 'coordinator', 'schedule'].filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]))
  const activity = await Activity.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
  if (!activity) return res.status(404).json({ success: false, message: 'Activity not found.' })
  res.json({ success: true, data: activity })
}

export async function deleteActivity(req, res) {
  const activity = await Activity.findByIdAndDelete(req.params.id)
  if (!activity) return res.status(404).json({ success: false, message: 'Activity not found.' })
  res.json({ success: true, message: 'Activity deleted.' })
}
