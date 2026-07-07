import express from 'express'
import multer from 'multer'
import { Application } from '../models/Application.js'
import { sendApplicationEmail } from '../services/mailer.js'
import { deleteResumeFromS3, getSignedResumeUrl, uploadResumeToS3 } from '../services/s3.js'

const allowedResumeExtensions = new Set(['pdf', 'doc', 'docx'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Number(process.env.RESUME_MAX_BYTES || 5 * 1024 * 1024) },
})

export function createApplicationRouter(requireAdmin, emitRealtimeChange = () => {}) {
  const router = express.Router()

  router.get('/', requireAdmin, async (req, res, next) => {
    try {
      const applications = await Application.findAll()
      res.json(applications.map(toAdminApplication))
    } catch (error) {
      next(error)
    }
  })

  router.get('/:id/resume-url', requireAdmin, async (req, res, next) => {
    try {
      const application = await Application.findById(req.params.id)
      if (!application) {
        return res.status(404).json({ message: 'Application not found' })
      }
      if (!application.resumeUrl) {
        return res.status(404).json({ message: 'Resume not found' })
      }

      const url = await getSignedResumeUrl(application.resumeUrl)
      return res.json({
        url,
        expiresIn: Number(process.env.AWS_S3_SIGNED_URL_EXPIRES_SECONDS || 3600),
      })
    } catch (error) {
      next(error)
    }
  })

  router.post('/', upload.single('resume'), async (req, res, next) => {
    try {
      const payload = normalizeApplication({
        ...req.body,
        resumeName: req.file?.originalname || req.body.resumeName || '',
        resumeUrl: '',
      })
      const validationError = validateApplicationSubmission(payload, req.file)
      if (validationError) {
        return res.status(400).json({ message: validationError })
      }

      payload.resumeUrl = await uploadResumeToS3(req.file)
      const application = await Application.create(payload)
      await sendApplicationEmail(application, req.file)
      emitRealtimeChange('applications', 'created', { id: application.id || application._id })
      res.status(201).json(toAdminApplication(application))
    } catch (error) {
      next(error)
    }
  })

  router.put('/:id', requireAdmin, async (req, res, next) => {
    try {
      const existingApplication = await Application.findById(req.params.id)
      if (!existingApplication) {
        return res.status(404).json({ message: 'Application not found' })
      }

      const update = {
        ...normalizeApplication({
          ...existingApplication,
          ...req.body,
          resumeName: existingApplication.resumeName,
          resumeUrl: existingApplication.resumeUrl,
        }),
        status: req.body.status || existingApplication.status || 'Applied',
      }
      const application = await Application.update(req.params.id, update)
      emitRealtimeChange('applications', 'updated', { id: application.id || application._id })
      return res.json(toAdminApplication(application))
    } catch (error) {
      next(error)
    }
  })

  router.delete('/:id', requireAdmin, async (req, res, next) => {
    try {
      const application = await Application.findById(req.params.id)
      if (!application) {
        return res.status(404).json({ message: 'Application not found' })
      }
      if (application.resumeUrl) {
        await deleteResumeFromS3(application.resumeUrl)
      }
      await Application.delete(req.params.id)
      emitRealtimeChange('applications', 'deleted', { id: application.id || application._id })
      return res.json({ message: 'Application deleted' })
    } catch (error) {
      next(error)
    }
  })

  return router
}

function toAdminApplication(application) {
  const { resumeUrl, ...safeApplication } = application
  return {
    ...safeApplication,
    hasResume: Boolean(resumeUrl),
  }
}

function clean(value) {
  return String(value || '').trim()
}

function validateApplicationSubmission(payload, resumeFile) {
  const requiredFields = ['fullName', 'email', 'mobile', 'currentLocation', 'qualification', 'specialization']
  if (requiredFields.some((field) => !payload[field])) {
    return 'Complete all required personal and professional fields.'
  }

  if (!/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(payload.fullName)) {
    return 'Enter a valid full name using letters and spaces.'
  }

  if (!/^\S+@\S+\.\S+$/.test(payload.email)) {
    return 'Enter a valid email address.'
  }

  if (!/^[+0-9][0-9\s-]{7,17}$/.test(payload.mobile)) {
    return 'Enter a valid mobile number.'
  }

  if (payload.totalExperience !== 'NA' && !/^\d+(\.\d{1,2})?$/.test(payload.totalExperience)) {
    return 'Total experience must be a number of years or NA.'
  }

  if (['totalExperience', 'currentEmployer', 'currentSalary', 'expectedSalary', 'noticePeriod'].some((field) => !payload[field])) {
    return 'Enter a value or select NA for experience, employer, salary, and notice period.'
  }

  if (!resumeFile) {
    return 'Upload your resume.'
  }

  const extension = resumeFile.originalname?.split('.').pop()?.toLowerCase() || ''
  if (!allowedResumeExtensions.has(extension)) {
    return 'Upload resume as PDF, DOC, or DOCX.'
  }

  return ''
}

function normalizeApplication(body) {
  return {
    jobId: clean(body.jobId) || undefined,
    jobTitle: clean(body.jobTitle),
    fullName: clean(body.fullName),
    email: clean(body.email),
    mobile: clean(body.mobile),
    currentLocation: clean(body.currentLocation),
    qualification: clean(body.qualification),
    specialization: clean(body.specialization),
    totalExperience: clean(body.totalExperience),
    currentEmployer: clean(body.currentEmployer),
    currentSalary: clean(body.currentSalary),
    expectedSalary: clean(body.expectedSalary),
    noticePeriod: clean(body.noticePeriod),
    resumeName: clean(body.resumeName),
    resumeUrl: clean(body.resumeUrl),
  }
}
