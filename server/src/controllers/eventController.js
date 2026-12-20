import Event from '../models/Event.js'
import Registration from '../models/Registration.js'

export async function listEvents(req, res) {
  const events = await Event.find().select('+registeredCount').populate('createdBy', 'name').sort({ date: 1 })
  res.json({ success: true, data: events })
}

export async function getEvent(req, res) {
  const event = await Event.findById(req.params.id).select('+registeredCount').populate('createdBy', 'name')
  if (!event) return res.status(404).json({ success: false, message: 'Event not found.' })
  res.json({ success: true, data: event })
}

export async function createEvent(req, res) {
  const { title, description, date, venue, capacity } = req.body
  const event = await Event.create({ title, description, date, venue, capacity, createdBy: req.user.id })
  res.status(201).json({ success: true, data: event })
}

export async function updateEvent(req, res) {
  const event = await Event.findById(req.params.id).select('+registeredCount')
  if (!event) return res.status(404).json({ success: false, message: 'Event not found.' })
  if (req.body.capacity !== undefined) {
    const activeCount = await Registration.countDocuments({ event: event.id, status: 'registered' })
    if (Number(req.body.capacity) < activeCount) {
      return res.status(409).json({ success: false, message: 'Capacity cannot be lower than the number of registered students.' })
    }
    event.registeredCount = activeCount
  }
  for (const key of ['title', 'description', 'date', 'venue', 'capacity']) {
    if (req.body[key] !== undefined) event[key] = req.body[key]
  }
  await event.save()
  res.json({ success: true, data: event })
}

export async function deleteEvent(req, res) {
  const event = await Event.findById(req.params.id)
  if (!event) return res.status(404).json({ success: false, message: 'Event not found.' })
  await Registration.deleteMany({ event: event.id })
  await event.deleteOne()
  res.json({ success: true, message: 'Event deleted.' })
}
