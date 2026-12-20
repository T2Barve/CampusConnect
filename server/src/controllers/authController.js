import jwt from 'jsonwebtoken'
import User from '../models/User.js'

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, rollNumber: user.rollNumber }
}

export async function register(req, res) {
  const { name, email, password, department, rollNumber } = req.body
  const user = await User.create({ name, email, password, department, rollNumber, role: 'student' })
  res.status(201).json({ success: true, token: createToken(user), user: publicUser(user) })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password')
  if (!user || !(await user.comparePassword(password || ''))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' })
  }
  res.json({ success: true, token: createToken(user), user: publicUser(user) })
}

export function me(req, res) {
  res.json({ success: true, data: publicUser(req.user) })
}
