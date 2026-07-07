import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { specialties } from '../data/siteData'
import { api } from '../services/api'
import { subscribeToRealtimeChanges } from '../services/realtime'

const initialForm = {
  fullName: '',
  email: '',
  mobile: '',
  currentLocation: '',
  qualification: '',
  specialization: '',
  totalExperience: '',
  currentEmployer: '',
  currentSalary: '',
  expectedSalary: '',
  noticePeriod: '',
}

const naFields = ['totalExperience', 'currentEmployer', 'currentSalary', 'expectedSalary', 'noticePeriod']
const allowedResumeExtensions = ['pdf', 'doc', 'docx']
const maxResumeBytes = 5 * 1024 * 1024

function trimForm(form) {
  return Object.fromEntries(Object.entries(form).map(([key, value]) => [key, String(value).trim()]))
}

function resumeExtension(file) {
  return file?.name?.split('.').pop()?.toLowerCase() || ''
}

export function CandidateApplication() {
  const [searchParams] = useSearchParams()
  const jobId = searchParams.get('jobId') || ''
  const [job, setJob] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [resumeFile, setResumeFile] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const loadSelectedJob = useCallback(async () => {
    if (!jobId) return
    const data = await api.getJob(jobId)
    setJob(data)
  }, [jobId])

  useEffect(() => {
    let active = true

    if (jobId) {
      api.getJob(jobId)
        .then((data) => { if (active) setJob(data) })
        .catch(() => { if (active) setJob(null) })
    }

    const unsubscribe = subscribeToRealtimeChanges((event) => {
      if (event.resource !== 'jobs' || !active) return
      if (event.data?.id && event.data.id !== jobId) return
      loadSelectedJob().catch(() => setJob(null))
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [jobId, loadSelectedJob])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  function toggleNa(key, checked) {
    update(key, checked ? 'NA' : '')
  }

  function handleResumeChange(event) {
    const file = event.target.files?.[0] || null
    setError('')

    if (!file) {
      setResumeFile(null)
      return
    }

    if (!allowedResumeExtensions.includes(resumeExtension(file))) {
      event.target.value = ''
      setResumeFile(null)
      setError('Upload resume as PDF, DOC, or DOCX.')
      return
    }

    if (file.size > maxResumeBytes) {
      event.target.value = ''
      setResumeFile(null)
      setError('Resume must be 5 MB or smaller.')
      return
    }

    setResumeFile(file)
  }

  function validateForm(nextForm) {
    const requiredFields = ['fullName', 'email', 'mobile', 'currentLocation', 'qualification', 'specialization']
    if (requiredFields.some((key) => !nextForm[key])) {
      return 'Complete all required personal and professional fields.'
    }

    if (!/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(nextForm.fullName)) {
      return 'Enter a valid full name using letters and spaces.'
    }

    if (!/^\S+@\S+\.\S+$/.test(nextForm.email)) {
      return 'Enter a valid email address.'
    }

    if (!/^[+0-9][0-9\s-]{7,17}$/.test(nextForm.mobile)) {
      return 'Enter a valid mobile number.'
    }

    if (nextForm.totalExperience !== 'NA' && !/^\d+(\.\d{1,2})?$/.test(nextForm.totalExperience)) {
      return 'Total experience must be a number of years or NA.'
    }

    if (naFields.some((key) => !nextForm[key])) {
      return 'Enter a value or select NA for experience, employer, salary, and notice period.'
    }

    if (!resumeFile) {
      return 'Upload your resume.'
    }

    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('')
    setError('')

    const nextForm = trimForm(form)
    const validationError = validateForm(nextForm)
    if (validationError) {
      setError(validationError)
      setForm(nextForm)
      return
    }

    setStatus('Submitting application...')

    try {
      const payload = new FormData()
      Object.entries(nextForm).forEach(([key, value]) => payload.append(key, value))
      payload.append('jobId', jobId)
      payload.append('jobTitle', job?.title || '')
      payload.append('resume', resumeFile)

      await api.createApplication(payload)
      window.location.hash = '#/success?type=application'
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  const isNa = (key) => form[key] === 'NA'

  return (
    <div className="page form-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <p className="eyebrow light">Candidate Application</p>
          <h1>Apply for a medical job</h1>
          <p>{job ? 'Selected role: ' + job.title + ' at ' + job.employerName : 'Submit your details and resume for the selected vacancy.'}</p>
        </div>
      </section>
      <section className="container form-shell">
        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend>Personal Information</legend>
            <div className="form-grid">
              <label>Full Name<input value={form.fullName} onChange={(e) => update('fullName', e.target.value)} autoComplete="name" minLength="2" maxLength="80" pattern="[A-Za-z][A-Za-z .'-]{1,79}" title="Use letters and spaces only." required /></label>
              <label>Email Address<input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" maxLength="120" required /></label>
              <label>Mobile Number<input value={form.mobile} onChange={(e) => update('mobile', e.target.value)} autoComplete="tel" inputMode="tel" pattern="[+0-9][0-9\s-]{7,17}" title="Enter a valid phone number." required /></label>
              <label>Current Location<input value={form.currentLocation} onChange={(e) => update('currentLocation', e.target.value)} autoComplete="address-level2" minLength="2" maxLength="120" required /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Professional Information</legend>
            <div className="form-grid">
              <label>Qualification<input placeholder="MBBS, MD, DNB" value={form.qualification} onChange={(e) => update('qualification', e.target.value)} minLength="2" maxLength="120" required /></label>
              <label>Specialization<select value={form.specialization} onChange={(e) => update('specialization', e.target.value)} required><option value="">Select specialization</option>{specialties.map((item) => <option key={item}>{item}</option>)}</select></label>

              <label className="with-na">Total Experience<input placeholder="Years" value={form.totalExperience} onChange={(e) => update('totalExperience', e.target.value)} inputMode="decimal" pattern="NA|\d+(\.\d{1,2})?" disabled={isNa('totalExperience')} required /><span className="na-toggle"><input type="checkbox" checked={isNa('totalExperience')} onChange={(e) => toggleNa('totalExperience', e.target.checked)} /> NA</span></label>
              <label className="with-na">Current Employer<input value={form.currentEmployer} onChange={(e) => update('currentEmployer', e.target.value)} minLength="2" maxLength="140" disabled={isNa('currentEmployer')} required /><span className="na-toggle"><input type="checkbox" checked={isNa('currentEmployer')} onChange={(e) => toggleNa('currentEmployer', e.target.checked)} /> NA</span></label>
              <label className="with-na">Current Salary<input value={form.currentSalary} onChange={(e) => update('currentSalary', e.target.value)} maxLength="80" disabled={isNa('currentSalary')} required /><span className="na-toggle"><input type="checkbox" checked={isNa('currentSalary')} onChange={(e) => toggleNa('currentSalary', e.target.checked)} /> NA</span></label>
              <label className="with-na">Expected Salary<input value={form.expectedSalary} onChange={(e) => update('expectedSalary', e.target.value)} maxLength="80" disabled={isNa('expectedSalary')} required /><span className="na-toggle"><input type="checkbox" checked={isNa('expectedSalary')} onChange={(e) => toggleNa('expectedSalary', e.target.checked)} /> NA</span></label>
              <label className="with-na">Notice Period<input placeholder="Immediate / 30 days" value={form.noticePeriod} onChange={(e) => update('noticePeriod', e.target.value)} maxLength="80" disabled={isNa('noticePeriod')} required /><span className="na-toggle"><input type="checkbox" checked={isNa('noticePeriod')} onChange={(e) => toggleNa('noticePeriod', e.target.checked)} /> NA</span></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Documents</legend>
            <label>Resume Upload<input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleResumeChange} required /></label>
          </fieldset>
          {error && <p className="status-message error">{error}</p>}
          {status && <p className="status-message">{status}</p>}
          <button className="button" type="submit">Apply</button>
        </form>
      </section>
    </div>
  )
}
