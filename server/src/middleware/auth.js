import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null
  if (!token) return res.status(401).json({ success: false, message: 'Please sign in to continue.' })
  let payload
  try { payload = jwt.verify(token, process.env.JWT_SECRET) } catch { return res.status(401).json({ success: false, message: 'Your session is invalid or expired.' }) }
  const user = await User.findById(payload.sub)
  if (!user) return res.status(401).json({ success: false, message: 'Account not found.' })
  req.user = user
  next()
})
export function adminOnly(req, res, next) { if (req.user?.role !== 'admin') return res.status(403).json({ success: false, message: 'Administrator access required.' }); next() }
