import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ success: false, message: 'Authentication required.' })
  if (!process.env.JWT_SECRET) return next(new Error('JWT_SECRET is not configured'))
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ success: false, message: 'Account no longer exists.' })
    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}
