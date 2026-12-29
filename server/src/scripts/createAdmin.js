import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
try {
  if (process.env.NODE_ENV === 'production') throw new Error('This development-only script cannot run in production.')
  const [name, email, password] = process.argv.slice(2)
  if (!name || !email || !password) throw new Error('Usage: npm run admin:create -- "Admin Name" admin@example.com "a-long-password"')
  if (password.length < 12) throw new Error('Choose an admin password of at least 12 characters.')
  await connectDB()
  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) { existing.name = name; existing.password = password; existing.role = 'admin'; await existing.save(); console.log(`Updated development admin account: ${existing.email}`) }
  else { const user = await User.create({ name, email, password, role: 'admin' }); console.log(`Created development admin account: ${user.email}`) }
} catch (error) { console.error(error.message); process.exitCode = 1 } finally { if (mongoose.connection.readyState) await mongoose.disconnect() }
