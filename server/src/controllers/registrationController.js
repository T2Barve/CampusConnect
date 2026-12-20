import Event from '../models/Event.js'
import Registration from '../models/Registration.js'
import User from '../models/User.js'

export async function createRegistration(req, res) {
  const eventId = req.body.event
  const event = await Event.findById(eventId)
  if (!event) return res.status(404).json({ success: false, message: 'Event not found.' })
  if (event.date <= new Date()) return res.status(409).json({ success: false, message: 'Registration is closed for this event.' })

  const existing = await Registration.findOne({ event: event.id, student: req.user.id })
  if (existing?.status === 'registered') {
    return res.status(409).json({ success: false, message: 'You are already registered for this event.' })
  }

  const slot = await Event.updateOne(
    { _id: event.id, $expr: { $lt: ['$registeredCount', '$capacity'] } },
    { $inc: { registeredCount: 1 } },
  )
  if (!slot.modifiedCount) {
    return res.status(409).json({ success: false, message: 'This event has reached capacity.' })
  }

  try {
    const registration = existing
      ? await Registration.findOneAndUpdate(
        { _id: existing.id, status: 'cancelled' },
        { $set: { status: 'registered' } },
        { new: true },
      )
      : await Registration.create({ event: event.id, student: req.user.id })
    if (!registration) {
      await Event.updateOne({ _id: event.id }, { $inc: { registeredCount: -1 } })
      return res.status(409).json({ success: false, message: 'Registration state changed. Please try again.' })
    }
    return res.status(201).json({ success: true, data: registration })
  } catch (error) {
    await Event.updateOne({ _id: event.id }, { $inc: { registeredCount: -1 } })
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'You are already registered for this event.' })
    }
    throw error
  }
}

export async function listMyRegistrations(req, res) {
  const registrations = await Registration.find({ student: req.user.id })
    .populate({ path: 'event', select: 'title description date venue capacity registeredCount' })
    .sort({ createdAt: -1 })
  res.json({ success: true, data: registrations })
}

export async function cancelRegistration(req, res) {
  const registration = await Registration.findOneAndUpdate(
    { _id: req.params.id, student: req.user.id, status: 'registered' },
    { $set: { status: 'cancelled' } },
    { new: true },
  )
  if (!registration) return res.status(404).json({ success: false, message: 'Active registration not found.' })
  await Event.updateOne({ _id: registration.event }, { $inc: { registeredCount: -1 } })
  res.json({ success: true, data: registration })
}

export async function listEventRegistrations(req, res) {
  const event = await Event.findById(req.params.eventId)
  if (!event) return res.status(404).json({ success: false, message: 'Event not found.' })
  const registrations = await Registration.find({ event: event.id })
    .populate('student', 'name email department rollNumber')
    .populate('event', 'title date venue')
    .sort({ createdAt: -1 })
  res.json({ success: true, data: registrations })
}

export async function listStudents(req, res) {
  const students = await User.find({ role: 'student' }).select('name email department rollNumber createdAt').sort({ name: 1 })
  res.json({ success: true, data: students })
}
