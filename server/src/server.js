import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import activityRoutes from './routes/activityRoutes.js'
import authRoutes from './routes/authRoutes.js'
import eventRoutes from './routes/eventRoutes.js'
import noticeRoutes from './routes/noticeRoutes.js'
import registrationRoutes from './routes/registrationRoutes.js'

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))
app.use((req, res, next) => {
  if (req.body === undefined || req.body === null) req.body = {}
  next()
})

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', database: mongoose.connection.readyState })
})

app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/registrations', registrationRoutes)
app.use('/api/notices', noticeRoutes)
app.use('/api/activities', activityRoutes)

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
})

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  let status = error.status || error.statusCode || 500
  let message = error.message || 'Internal server error.'

  if (error.name === 'ValidationError') {
    status = 400
    message = Object.values(error.errors).map((item) => item.message).join(' ')
  } else if (error.name === 'CastError') {
    status = 400
    message = `Invalid ${error.path}.`
  } else if (error.code === 11000) {
    status = 409
    message = 'A record with that value already exists.'
  } else if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    status = 401
    message = 'Your session is invalid or has expired.'
  } else if (status === 500) {
    console.error(error)
    message = 'Internal server error.'
  }

  res.status(status).json({ success: false, message })
})

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.toLowerCase().includes('replace-with')) {
    throw new Error('Set JWT_SECRET in server/.env to a unique random value of at least 32 characters.')
  }
  await connectDB()
  const port = process.env.PORT || 5000
  app.listen(port, () => console.log(`CampusConnect API listening on http://localhost:${port}`))
}

startServer().catch((error) => {
  console.error('Server startup failed:', error.message)
  process.exitCode = 1
})

export default app
