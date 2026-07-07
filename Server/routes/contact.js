import express from 'express'
import { sendContactEmail } from '../services/mailer.js'

export function createContactRouter() {
  const router = express.Router()

  router.post('/', async (req, res, next) => {
    try {
      const payload = normalizeContact(req.body)
      const missing = ['fullName', 'email', 'mobile', 'message'].filter((key) => !payload[key])

      if (missing.length > 0) {
        return res.status(400).json({ message: 'Please complete all required contact fields.' })
      }

      await sendContactEmail(payload)
      res.status(201).json({ message: 'Message sent successfully.' })
    } catch (error) {
      next(error)
    }
  })

  return router
}

function normalizeContact(body) {
  return {
    fullName: String(body.fullName || '').trim(),
    email: String(body.email || '').trim(),
    mobile: String(body.mobile || '').trim(),
    currentLocation: String(body.currentLocation || '').trim(),
    interest: String(body.interest || '').trim(),
    message: String(body.message || '').trim(),
  }
}
