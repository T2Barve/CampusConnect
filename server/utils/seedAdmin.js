import 'dotenv/config'
import mongoose from 'mongoose'
import connectDB from '../src/config/db.js'
import User from '../src/models/User.js'

async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.toLowerCase().includes('replace-with')) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in server/.env before seeding.')
  }
  if (ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must contain at least 8 characters.')

  await connectDB()
  const email = ADMIN_EMAIL.toLowerCase().trim()
  const existing = await User.findOne({ email })
  if (existing) {
    if (existing.role !== 'admin') {
      throw new Error(`An account already uses ${email}, but it is not an admin. Choose an unused ADMIN_EMAIL.`)
    }
    console.log(`Admin account already exists for ${email}; no changes made.`)
    return
  }
  await User.create({ name: ADMIN_NAME, email, password: ADMIN_PASSWORD, role: 'admin' })
  console.log(`Admin account created for ${email}.`)
}

try {
  await seedAdmin()
} catch (error) {
  console.error('Admin seed failed:', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
