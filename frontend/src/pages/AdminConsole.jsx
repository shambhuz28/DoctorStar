import { useCallback, useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { api, clearAdminToken, getAdminToken, setAdminToken } from '../services/api'
import { subscribeToRealtimeChanges } from '../services/realtime'
import logo from '../assets/Startmanagement_logo.png';


const initialJobForm = {
  title: '',
  employerName: '',
  state: '',
  city: '',
  location: '',
  department: '',
  jobType: 'Full-time',
  careerLevel: '',
  qualification: '',
  specialty: '',
  experience: '',
  salary: '',
  gender: 'Any',
  postedDate: '',
  description: '',
  skills: '',
  benefits: '',
  industry: 'Healthcare Services',
  vacancies: 1,
}

const applicationStatuses = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offered', 'Rejected']

function toJobForm(job) {
  return {
    title: job.title || '',
    employerName: job.employerName || '',
    state: job.state || '',
    city: job.city || '',
    location: job.location || '',
    department: job.department || '',
    jobType: job.jobType || 'Full-time',
    careerLevel: job.careerLevel || '',
    qualification: job.qualification || '',
    specialty: job.specialty || '',
    experience: job.experience || '',
    salary: job.salary || '',
    gender: job.gender || 'Any',
    postedDate: job.postedDate || '',
    description: job.description || '',
    skills: (job.skills || []).join(', '),
    benefits: (job.benefits || []).join(', '),
    industry: job.industry || 'Healthcare Services',
    vacancies: job.vacancies || 1,
  }
}

function normalizeJobForm(form) {
  return {
    ...form,
    experience: Number(form.experience || 0),
    vacancies: Number(form.vacancies || 1),
    skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean),
    benefits: form.benefits.split(',').map((item) => item.trim()).filter(Boolean),
  }
}

function AdminLogin({ onLogin }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await api.loginAdmin(credentials)
      setAdminToken(data.token)
      onLogin(data.admin)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-auth-screen">
      <section className="admin-login-card">
        <p className="eyebrow">Restricted Admin</p>
        <h1>Star Recruiters control room</h1>
        <p>Sign in to manage jobs, candidate applications, and recruitment records.</p>
        <form onSubmit={handleSubmit}>
          <label>Username<input value={credentials.username} onChange={(e) => setCredentials((current) => ({ ...current, username: e.target.value }))} required /></label>
          <label>Password<input type="password" value={credentials.password} onChange={(e) => setCredentials((current) => ({ ...current, password: e.target.value }))} required /></label>
          {error && <p className="status-message error">{error}</p>}
          <button type="submit" className="button" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      </section>
    </div>
  )
}

export function AdminConsole() {
  const [admin, setAdmin] = useState(null)
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [activeTab, setActiveTab] = useState('jobs')
  const [editingJobId, setEditingJobId] = useState('')
  const [jobForm, setJobForm] = useState(initialJobForm)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [resumeLoadingId, setResumeLoadingId] = useState('')

  const metrics = useMemo(() => {
    const openVacancies = jobs.reduce((total, job) => total + Number(job.vacancies || 0), 0)
    const shortlisted = applications.filter((item) => ['Shortlisted', 'Interview', 'Offered'].includes(item.status)).length
    return { openVacancies, shortlisted }
  }, [applications, jobs])

  const refreshData = useCallback(async () => {
    const [jobsData, applicationData] = await Promise.all([api.getJobs(), api.getApplications()])
    setJobs(jobsData)
    setApplications(applicationData)
  }, [])

  useEffect(() => {
    let active = true

    async function bootstrap() {
      const token = getAdminToken()
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const profile = await api.getAdminProfile()
        if (!active) return
        setAdmin(profile.admin)
        await refreshData()
      } catch {
        clearAdminToken()
      } finally {
        if (active) setLoading(false)
      }
    }

    bootstrap()
    return () => {
      active = false
    }
  }, [refreshData])

  useEffect(() => {
    if (!admin) return undefined

    return subscribeToRealtimeChanges((event) => {
      if (!['jobs', 'applications'].includes(event.resource)) return
      refreshData().catch((err) => setError(err.message))
    })
  }, [admin, refreshData])

  async function handleLogin(adminProfile) {
    setAdmin(adminProfile)
    setLoading(true)
    try {
      await refreshData()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    clearAdminToken()
    setAdmin(null)
    setApplications([])
    setJobs([])
  }

  function resetJobForm() {
    setEditingJobId('')
    setJobForm(initialJobForm)
  }

  async function saveJob(event) {
    event.preventDefault()
    setError('')
    setStatus(editingJobId ? 'Updating job...' : 'Publishing job...')

    try {
      const payload = normalizeJobForm(jobForm)
      if (editingJobId) {
        await api.updateJob(editingJobId, payload)
      } else {
        await api.createJob(payload)
      }
      resetJobForm()
      await refreshData()
      setStatus('Job saved.')
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  function editJob(job) {
    setEditingJobId(job._id || job.id)
    setJobForm(toJobForm(job))
    setActiveTab('jobs')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteJob(id) {
    if (!window.confirm('Delete this job posting?')) return
    setError('')
    try {
      await api.deleteJob(id)
      await refreshData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function updateApplicationStatus(application, statusValue) {
    setError('')
    try {
      await api.updateApplication(application._id, { ...application, status: statusValue })
      await refreshData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteApplication(id) {
    if (!window.confirm('Delete this application?')) return
    setError('')
    try {
      await api.deleteApplication(id)
      await refreshData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function viewResume(application) {
    const applicationId = application._id || application.id
    if (!applicationId) return

    setError('')
    setStatus('Preparing resume link...')
    setResumeLoadingId(applicationId)

    const resumeWindow = window.open('about:blank', '_blank')
    try {
      if (!resumeWindow) {
        throw new Error('Allow pop-ups to view resumes.')
      }

      resumeWindow.opener = null
      const { url } = await api.getApplicationResumeUrl(applicationId)
      resumeWindow.location.href = url
      setStatus('Resume link opened.')
    } catch (err) {
      if (resumeWindow) resumeWindow.close()
      setError(err.message)
      setStatus('')
    } finally {
      setResumeLoadingId('')
    }
  }

  function downloadApplications() {
    const rows = applications.map((item) => ({
      Status: item.status || 'Applied',
      'Applied For': item.jobTitle || 'General application',
      'Full Name': item.fullName,
      Email: item.email,
      Mobile: item.mobile,
      Location: item.currentLocation,
      Qualification: item.qualification,
      Specialization: item.specialization,
      Experience: item.totalExperience,
      'Current Employer': item.currentEmployer,
      'Current Salary': item.currentSalary,
      'Expected Salary': item.expectedSalary,
      'Notice Period': item.noticePeriod,
      Resume: item.resumeName,
      'Resume Access': item.resumeName ? 'Available from admin console' : '',
      'Applied On': item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : '',
    }))
    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.json_to_sheet(rows)
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications')
    XLSX.writeFile(workbook, `star-recruiters-applications-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  if (loading) {
    return <div className="admin-auth-screen"><p className="status-message">Loading admin console...</p></div>
  }

  if (!admin) {
    return <AdminLogin onLogin={handleLogin} />
  }

  const updateJobField = (key, value) => setJobForm((current) => ({ ...current, [key]: value }))

  return (
    <div className="admin-console">
      <aside className="admin-sidebar">
        <a href="#/sr-admin-console" className="brand">
          <span className="brand-mark"><img src={logo} alt="Start Management" /></span>
          <span><strong>Star Recruiters</strong><small>Admin Console</small></span>
        </a>
        <nav>
          <button type="button" className={activeTab === 'jobs' ? 'active' : ''} onClick={() => setActiveTab('jobs')}>Jobs</button>
          <button type="button" className={activeTab === 'applications' ? 'active' : ''} onClick={() => setActiveTab('applications')}>Applications</button>
        </nav>
        <button type="button" className="button button-small outline" onClick={handleLogout}>Sign Out</button>
      </aside>

      <main className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <p className="eyebrow">Authenticated Admin</p>
            <h1>Recruitment operations dashboard</h1>
          </div>
          <div className="admin-user">{admin.username}</div>
        </header>

        {error && <p className="status-message error">{error}</p>}
        {status && <p className="status-message">{status}</p>}

        <section className="admin-metrics">
          <article><span>{jobs.length}</span><p>Active job posts</p></article>
          <article><span>{metrics.openVacancies}</span><p>Open vacancies</p></article>
          <article><span>{applications.length}</span><p>Total applications</p></article>
          <article><span>{metrics.shortlisted}</span><p>Priority candidates</p></article>
        </section>

        {activeTab === 'jobs' && (
          <section className="admin-section-grid">
            <form className="admin-editor" onSubmit={saveJob}>
              <div className="row-heading">
                <div><p className="eyebrow">Job Control</p><h2>{editingJobId ? 'Edit job post' : 'Create job post'}</h2></div>
                {editingJobId && <button type="button" className="button button-small outline" onClick={resetJobForm}>Cancel Edit</button>}
              </div>
              <div className="form-grid">
                <label>Job Title<input value={jobForm.title} onChange={(e) => updateJobField('title', e.target.value)} required /></label>
                <label>Workplace / Facility<input value={jobForm.employerName} onChange={(e) => updateJobField('employerName', e.target.value)} required /></label>
                <label>State<input value={jobForm.state} onChange={(e) => updateJobField('state', e.target.value)} required /></label>
                <label>City<input value={jobForm.city} onChange={(e) => updateJobField('city', e.target.value)} required /></label>
                <label>Display Location<input value={jobForm.location} onChange={(e) => updateJobField('location', e.target.value)} placeholder="City, State" /></label>
                <label>Department<input value={jobForm.department} onChange={(e) => updateJobField('department', e.target.value)} required /></label>
                <label>Job Type<select value={jobForm.jobType} onChange={(e) => updateJobField('jobType', e.target.value)}><option>Full-time</option><option>Part-time</option><option>Rotational Shift</option><option>Visiting Consultant</option><option>Contract</option></select></label>
                <label>Career Level<input value={jobForm.careerLevel} onChange={(e) => updateJobField('careerLevel', e.target.value)} /></label>
                <label>Qualification<input value={jobForm.qualification} onChange={(e) => updateJobField('qualification', e.target.value)} required /></label>
                <label>Specialty<input value={jobForm.specialty} onChange={(e) => updateJobField('specialty', e.target.value)} /></label>
                <label>Experience<input type="number" min="0" value={jobForm.experience} onChange={(e) => updateJobField('experience', e.target.value)} required /></label>
                <label>Salary<input value={jobForm.salary} onChange={(e) => updateJobField('salary', e.target.value)} required /></label>
                <label>Gender<select value={jobForm.gender} onChange={(e) => updateJobField('gender', e.target.value)}><option>Any</option><option>Male preferred</option><option>Female preferred</option></select></label>
                <label>Posted Date<input value={jobForm.postedDate} onChange={(e) => updateJobField('postedDate', e.target.value)} placeholder="23 Jun 2026" /></label>
                <label>Industry<input value={jobForm.industry} onChange={(e) => updateJobField('industry', e.target.value)} /></label>
                <label>Vacancies<input type="number" min="1" value={jobForm.vacancies} onChange={(e) => updateJobField('vacancies', e.target.value)} required /></label>
                <label className="full-span">Skills<input value={jobForm.skills} onChange={(e) => updateJobField('skills', e.target.value)} placeholder="OPD, ICU, Emergency Care" /></label>
                <label className="full-span">Benefits<input value={jobForm.benefits} onChange={(e) => updateJobField('benefits', e.target.value)} placeholder="Accommodation, Incentives" /></label>
                <label className="full-span">Description<textarea rows="5" value={jobForm.description} onChange={(e) => updateJobField('description', e.target.value)} required /></label>
              </div>
              <button type="submit" className="button">{editingJobId ? 'Update Job' : 'Publish Job'}</button>
            </form>

            <div className="admin-table-panel">
              <div className="row-heading results-heading"><div><p className="eyebrow">Live Jobs</p><h2>{jobs.length} posts</h2></div></div>
              <div className="admin-list compact-list">
                {jobs.map((job) => {
                  const id = job._id || job.id
                  return (
                    <article className="admin-row" key={id}>
                      <div>
                        <h3>{job.title}</h3>
                        <p>{job.employerName} | {job.city}, {job.state} | {job.vacancies} vacancies</p>
                      </div>
                      <div className="admin-actions">
                        <a href={`#/job?id=${id}`} className="button button-small outline">View</a>
                        <button type="button" className="button button-small secondary" onClick={() => editJob(job)}>Edit</button>
                        <button type="button" className="button button-small danger" onClick={() => deleteJob(id)}>Delete</button>
                      </div>
                    </article>
                  )
                })}
                {jobs.length === 0 && <p className="status-message">No jobs posted yet.</p>}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'applications' && (
          <section className="admin-table-panel">
            <div className="row-heading results-heading">
              <div><p className="eyebrow">Candidate Records</p><h2>{applications.length} applications</h2></div>
              <button type="button" className="button button-small" onClick={downloadApplications} disabled={applications.length === 0}>Download Excel</button>
            </div>
            <div className="admin-data-table">
              <table>
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Applied For</th>
                    <th>Clinical Profile</th>
                    <th>Compensation</th>
                    <th>Resume</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => {
                    const applicationId = application._id || application.id
                    return (
                      <tr key={applicationId}>
                        <td><strong>{application.fullName}</strong><span>{application.email}</span><span>{application.mobile}</span><span>{application.currentLocation}</span></td>
                        <td>{application.jobTitle || 'General application'}</td>
                        <td><span>{application.qualification}</span><span>{application.specialization}</span><span>{application.totalExperience} years</span><span>{application.currentEmployer || 'No employer listed'}</span></td>
                        <td><span>Current: {application.currentSalary || 'NA'}</span><span>Expected: {application.expectedSalary || 'NA'}</span><span>Notice: {application.noticePeriod || 'NA'}</span></td>
                        <td>
                          {application.hasResume ? (
                            <button type="button" className="button button-small outline" onClick={() => viewResume(application)} disabled={resumeLoadingId === applicationId}>
                              {resumeLoadingId === applicationId ? 'Preparing...' : (application.resumeName || 'View Resume')}
                            </button>
                          ) : (application.resumeName || 'Not uploaded')}
                        </td>
                        <td><select value={application.status || 'Applied'} onChange={(e) => updateApplicationStatus(application, e.target.value)}>{applicationStatuses.map((item) => <option key={item}>{item}</option>)}</select></td>
                        <td><button type="button" className="button button-small danger" onClick={() => deleteApplication(applicationId)}>Delete</button></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {applications.length === 0 && <p className="status-message">No applications received yet.</p>}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
