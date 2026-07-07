import jwt from 'jsonwebtoken'

export function createAuthMiddleware() {
  return function requireAdmin(req, res, next) {
    const header = req.get('authorization') || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''

    if (!token) {
      return res.status(401).json({ message: 'Admin authentication required' })
    }

    try {
      req.admin = jwt.verify(token, getJwtSecret())
      return next()
    } catch {
      return res.status(401).json({ message: 'Invalid or expired admin session' })
    }
  }
}

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'change-this-development-secret'
}
