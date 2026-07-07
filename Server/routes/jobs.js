import express from 'express'
import { Job } from '../models/Job.js'

export function createJobRouter(requireAdmin, emitRealtimeChange = () => {}) {
  const router = express.Router()

  router.get('/', async (req, res, next) => {
    try {
      res.json(await Job.findAll())
    } catch (error) {
      next(error)
    }
  })

  router.get('/:id', async (req, res, next) => {
    try {
      const job = await Job.findById(req.params.id)
      return job ? res.json(job) : res.status(404).json({ message: 'Job not found' })
    } catch (error) {
      next(error)
    }
  })

  router.post('/', requireAdmin, async (req, res, next) => {
    try {
      const job = await Job.create(normalizeJob(req.body))
      emitRealtimeChange('jobs', 'created', { id: job.id || job._id })
      res.status(201).json(job)
    } catch (error) {
      next(error)
    }
  })

  router.put('/:id', requireAdmin, async (req, res, next) => {
    try {
      const job = await Job.update(req.params.id, normalizeJob(req.body))
      if (!job) return res.status(404).json({ message: 'Job not found' })

      emitRealtimeChange('jobs', 'updated', { id: job.id || job._id })
      return res.json(job)
    } catch (error) {
      next(error)
    }
  })

  router.delete('/:id', requireAdmin, async (req, res, next) => {
    try {
      const job = await Job.delete(req.params.id)
      if (!job) return res.status(404).json({ message: 'Job not found' })

      emitRealtimeChange('jobs', 'deleted', { id: job.id || job._id })
      return res.json({ message: 'Job deleted' })
    } catch (error) {
      next(error)
    }
  })

  return router
}

function normalizeJob(body) {
  return {
    title: body.title,
    employerName: body.employerName,
    state: body.state,
    city: body.city,
    location: body.location || [body.city, body.state].filter(Boolean).join(', '),
    department: body.department,
    jobType: body.jobType,
    careerLevel: body.careerLevel || '',
    qualification: Array.isArray(body.qualification) ? body.qualification.join(' / ') : body.qualification,
    specialty: body.specialty || '',
    experience: Number(body.experience || 0),
    salary: body.salary,
    gender: body.gender || 'Any',
    postedDate: body.postedDate || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    description: body.description,
    skills: Array.isArray(body.skills) ? body.skills : String(body.skills || '').split(',').map((item) => item.trim()).filter(Boolean),
    benefits: Array.isArray(body.benefits) ? body.benefits : String(body.benefits || '').split(',').map((item) => item.trim()).filter(Boolean),
    industry: body.industry || 'Healthcare Services',
    vacancies: Number(body.vacancies || 1),
  }
}
