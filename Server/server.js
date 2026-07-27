import dotenv from 'dotenv'
import express from 'express'
import { createServer } from 'node:http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import { connectDB } from './db/connect.js'
import { createAuthMiddleware } from './middleware/auth.js'
import { createApplicationRouter } from './routes/applications.js'
import { createAuthRouter } from './routes/auth.js'
import { createJobRouter } from './routes/jobs.js'
import { createContactRouter } from './routes/contact.js'

dotenv.config()
#tetsing
const app = express()
const PORT = process.env.PORT 
const allowedOrigins = process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true
const httpServer = createServer(app)
const io = new SocketIOServer(httpServer, {
  cors: { origin: allowedOrigins },
})

function emitRealtimeChange(resource, action, data = {}) {
  io.emit('data:changed', {
    resource,
    action,
    data,
    at: new Date().toISOString(),
  })
}

io.on('connection', (socket) => {
  socket.emit('realtime:ready', { at: new Date().toISOString() })
})

app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

await connectDB()
const requireAdmin = createAuthMiddleware()

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'postgresql' })
})

app.use('/api/auth', createAuthRouter(requireAdmin))
app.use('/api/jobs', createJobRouter(requireAdmin, emitRealtimeChange))
app.use('/api/applications', createApplicationRouter(requireAdmin, emitRealtimeChange))
app.use('/api/contact', createContactRouter())

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  console.error(error)
  res.status(500).json({ message: 'Server error' })
})

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
