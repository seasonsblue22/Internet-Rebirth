import jwt from 'jsonwebtoken'
import { z } from 'zod'
import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'
const credentials = z.object({ name: z.string().trim().min(2).max(80), email: z.string().email().max(254), password: z.string().min(8).max(128) })
function tokenFor(user) { return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' }) }
const safeUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role, address: user.address })
export const register = asyncHandler(async (req, res) => {
  const data = credentials.parse(req.body)
  const exists = await User.exists({ email: data.email.toLowerCase() })
  if (exists) return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
  const user = await User.create({ ...data, role: 'user' })
  res.status(201).json({ success: true, data: { token: tokenFor(user), user: safeUser(user) } })
})
export const login = asyncHandler(async (req, res) => {
  const data = z.object({ email: z.string().email(), password: z.string().min(1).max(128) }).parse(req.body)
  const user = await User.findOne({ email: data.email.toLowerCase() }).select('+password')
  if (!user || !(await user.comparePassword(data.password))) return res.status(401).json({ success: false, message: 'Email or password is incorrect.' })
  res.json({ success: true, data: { token: tokenFor(user), user: safeUser(user) } })
})
export const me = asyncHandler(async (req, res) => res.json({ success: true, data: { user: safeUser(req.user) } }))
