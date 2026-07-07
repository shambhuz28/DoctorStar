import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../middleware/auth.js'

const DEFAULT_ADMIN_USERNAME = 'admin'
const DEFAULT_ADMIN_PASSWORD = 'admin123'

export function createAuthRouter(requireAdmin) {
  const router = express.Router()

  router.post('/login', async (req, res, next) => {
    try {
      const { username = '', password = '' } = req.body
      const adminUsername = process.env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME
      const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || ''
      const adminPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD
      const passwordMatches = adminPasswordHash
        ? await bcrypt.compare(password, adminPasswordHash)
        : password === adminPassword

      if (username !== adminUsername || !passwordMatches) {
        return res.status(401).json({ message: 'Invalid admin credentials' })
      }

      const token = jwt.sign(
        { role: 'admin', username: adminUsername },
        getJwtSecret(),
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' },
      )

      return res.json({
        token,
        admin: { username: adminUsername, role: 'admin' },
      })
    } catch (error) {
      next(error)
    }
  })

  router.get('/me', requireAdmin, (req, res) => {
    res.json({ admin: { username: req.admin.username, role: req.admin.role } })
  })

  return router
}
