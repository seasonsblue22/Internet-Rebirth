import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { connectDB } from './config/db.js'
import routes from './routes/index.js'
import { notFound, errorHandler } from './middleware/errors.js'
const app = express()
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(value => value.trim().replace(/\/+$/, ''))
  .filter(Boolean)
const corsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
}
app.use(helmet())
app.use(cors(corsOptions))
app.use(express.json({ limit: '1mb' }))
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }))
app.get('/api/health', (req, res) => res.json({ success: true, message: 'NexaStore API is ready.' }))
app.use('/api', routes)
app.use(notFound); app.use(errorHandler)
const port = Number(process.env.PORT) || 5000
connectDB().then(() => app.listen(port, () => console.log(`NexaStore API listening on ${port}`))).catch(error => { console.error('Could not start NexaStore API:', error.message); process.exit(1) })
