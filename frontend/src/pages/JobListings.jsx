import { useCallback, useEffect, useMemo, useState } from 'react'
import JobCard from '../components/JobCard'
import { specialties } from '../data/siteData'
import { api } from '../services/api'
import { subscribeToRealtimeChanges } from '../services/realtime'

const qualifications = ['MBBS', 'MD', 'DNB', 'BAMS', 'BHMS', 'BDS', 'GNM', 'B.Sc Nursing', 'Other']
const salaryRanges = ['Under INR 1L', 'INR 1L - 2L', 'INR 2L - 3L', 'Above INR 3L']

function salaryBand(job) {
  const salary = `${job.salary}`.toLowerCase()
  if (salary.includes('3.') || salary.includes('4.') || salary.includes('above')) return 'Above INR 3L'
  if (salary.includes('2.')) return 'INR 2L - 3L'
  if (salary.includes('90') || salary.includes('1.')) return 'INR 1L - 2L'
  return 'Under INR 1L'
}

export function JobListings() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ state: '', city: '', jobType: '', qualification: '', specialty: '', experience: '', salary: '' })

  const loadJobs = useCallback(async () => {
    setError('')
    const data = await api.getJobs()
    setJobs(data)
  }, [])

  useEffect(() => {
    let active = true

    api.getJobs()
      .then((data) => {
        if (!active) return
        setJobs(data)
        setError('')
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })

    const unsubscribe = subscribeToRealtimeChanges((event) => {
      if (event.resource !== 'jobs' || !active) return
      loadJobs().catch((err) => setError(err.message))
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [loadJobs])

  const states = useMemo(() => [...new Set(jobs.map((job) => job.state).filter(Boolean))], [jobs])
  const cities = useMemo(() => [...new Set(jobs.map((job) => job.city).filter(Boolean))], [jobs])
  const jobTypes = useMemo(() => [...new Set(jobs.map((job) => job.jobType).filter(Boolean))], [jobs])

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  const filtered = useMemo(() => jobs.filter((job) => {
    const qualificationMatch = !filters.qualification || job.qualification.toLowerCase().includes(filters.qualification.toLowerCase())
    const experienceMatch = !filters.experience || Number(job.experience) >= Number(filters.experience)
    return (!filters.state || job.state === filters.state)
      && (!filters.city || job.city === filters.city)
      && (!filters.jobType || job.jobType === filters.jobType)
      && qualificationMatch
      && (!filters.specialty || job.specialty === filters.specialty)
      && experienceMatch
      && (!filters.salary || salaryBand(job) === filters.salary)
  }), [filters, jobs])

  return (
    <div className="page jobs-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <p className="eyebrow light">Job Listings</p>
          <h1>Current doctor and medical staff openings</h1>
          <p>Filter vacancies by state, city, job type, qualification, specialty, experience, and salary range.</p>
        </div>
      </section>
      <section className="container listing-layout">
        <aside className="filter-panel">
          <h2>Filters</h2>
          <label>State<select value={filters.state} onChange={(e) => updateFilter('state', e.target.value)}><option value="">All States</option>{states.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>City<select value={filters.city} onChange={(e) => updateFilter('city', e.target.value)}><option value="">All Cities</option>{cities.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Job Type<select value={filters.jobType} onChange={(e) => updateFilter('jobType', e.target.value)}><option value="">Any Type</option>{jobTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Qualification<select value={filters.qualification} onChange={(e) => updateFilter('qualification', e.target.value)}><option value="">Any Qualification</option>{qualifications.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Specialty<select value={filters.specialty} onChange={(e) => updateFilter('specialty', e.target.value)}><option value="">Any Specialty</option>{specialties.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Experience<input type="number" min="0" placeholder="Minimum years" value={filters.experience} onChange={(e) => updateFilter('experience', e.target.value)} /></label>
          <label>Salary Range<select value={filters.salary} onChange={(e) => updateFilter('salary', e.target.value)}><option value="">Any Salary</option>{salaryRanges.map((item) => <option key={item}>{item}</option>)}</select></label>
          <button className="button secondary" type="button" onClick={() => setFilters({ state: '', city: '', jobType: '', qualification: '', specialty: '', experience: '', salary: '' })}>Reset Filters</button>
        </aside>
        <div className="listing-results">
          <div className="row-heading results-heading"><div><p className="eyebrow">Available Openings</p><h2>{loading ? 'Loading jobs' : `${filtered.length} matching jobs`}</h2></div><a href="#/contact" className="button button-small outline">Contact Recruiter</a></div>
          {error && <p className="status-message error">{error}</p>}
          {!loading && filtered.length === 0 && <p className="status-message">No jobs match the selected filters.</p>}
          <div className="jobs-grid single">{filtered.map((job) => <JobCard key={job._id || job.id} job={job} />)}</div>
        </div>
      </section>
    </div>
  )
}
