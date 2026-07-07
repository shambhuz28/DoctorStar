import { useCallback, useEffect, useState } from 'react'
import JobCard from '../components/JobCard'
import { specialties } from '../data/siteData'
import { api } from '../services/api'
import { subscribeToRealtimeChanges } from '../services/realtime'

const services = [
  ['Career Matching', 'Relevant medical and healthcare job openings matched to candidate qualifications, location, and joining timeline.'],
  ['Profile Screening', 'Recruiter review of candidate details, experience, salary expectations, and documentation readiness.'],
  ['Interview Coordination', 'Practical follow-up for shortlists, interviews, offers, and joining updates.'],
]

const reasons = ['Verified job openings', 'Candidate-first follow-up', 'Pan-India healthcare network', 'Dedicated recruitment coordinators']

export function Home() {
  const [liveJobs, setLiveJobs] = useState([])

  const loadJobs = useCallback(async () => {
    const data = await api.getJobs()
    setLiveJobs(data)
  }, [])

  useEffect(() => {
    let active = true

    api.getJobs()
      .then((data) => { if (active) setLiveJobs(data) })
      .catch(() => {})
    const unsubscribe = subscribeToRealtimeChanges((event) => {
      if (event.resource !== 'jobs' || !active) return
      api.getJobs()
      .then((data) => { if (active) setLiveJobs(data) })
      .catch(() => {})
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [loadJobs])

  const featured = liveJobs.slice(0, 3)
  const latest = liveJobs.slice(3, 6)

  return (
    <div className="page home-page">
      <section className="hero-banner" style={{ backgroundImage: 'linear-gradient(90deg, rgba(5, 32, 43, 0.88), rgba(5, 32, 43, 0.48)), url(' + ')' }}>
        <div className="container hero-content">
          <div>
            <p className="eyebrow light">Candidate-focused healthcare recruitment</p>
            <h1>Find medical jobs that match your profile and joining goals.</h1>
            <p>Star Management & Services helps doctors, nurses, and healthcare professionals discover suitable openings and move through the application process with recruiter support.</p>
            <div className="hero-actions">
              <a href="#/jobs" className="button">Search Jobs</a>
              <a href="#/apply" className="button secondary-light">Apply Now</a>
              <a href="#/contact" className="button ghost-light">Contact Team</a>
            </div>
          </div>
        </div>
      </section>

      <section className="container company-highlight">
  <div className="two-column">
    <div>
      <p className="eyebrow">About Star Management & Services</p>
      <h2>
        Trusted Doctor Placement & Healthcare Recruitment Consultancy
      </h2>
    </div>

    <div>
      <p>
        Star Management & Services Pune is a leading Doctors Provider
        Consultancy serving hospitals and healthcare professionals across
        India. With years of experience in medical recruitment, we help
        hospitals find qualified doctors and assist healthcare professionals
        in securing rewarding career opportunities.
      </p>

      <p>
        Through our strong network of hospitals and medical institutions, we
        provide fast recruitment solutions for MBBS doctors, specialists,
        super-specialists, and other healthcare professionals. Our team
        remains committed to supporting both hospitals and candidates
        throughout the hiring process.
      </p>
    </div>
  </div>
</section>

      <section className="container search-panel" aria-label="Search Jobs">
        <div className="section-heading compact">
          <p className="eyebrow">Search Jobs</p>
          <h2>Search by location, state, or specialty</h2>
        </div>
        <form className="quick-search" onSubmit={(event) => { event.preventDefault(); window.location.hash = '#/jobs'; window.scrollTo(0, 0)}}>
          <label>Search by Location/State<input placeholder="Mumbai, Maharashtra" /></label>
          <label>Search by Specialty<select defaultValue=""><option value="">All Specialties</option>{specialties.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Job Type<select defaultValue=""><option value="">All Job Types</option><option>Full-time</option><option>Part-time</option><option>Rotational Shift</option></select></label>
          <button className="button" type="submit">Search Jobs</button>
        </form>
        <div className="search-actions">
          <a href="#/apply" className="button secondary"   onClick={() => window.scrollTo(0, 0)}>Apply Now</a>
          <a href="#/contact" className="button outline">Contact Recruiter</a>
        </div>
      </section>

      <section className="container two-column intro-block">
        <div>
          <p className="eyebrow">Company Introduction</p>
          <h2>Healthcare recruitment built around candidate movement.</h2>
        </div>
        <p>We support candidates from profile submission to screening, interview coordination, offer follow-up, and joining confirmation. Our focus is medical and healthcare career movement across India.</p>
      </section>

      <section className="container">
        <div className="section-heading">
          <p className="eyebrow">Services Overview</p>
          <h2>Recruitment services for candidates</h2>
        </div>
        <div className="card-grid three">
          {services.map(([title, text]) => <article className="info-card" key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container">
          <div className="section-heading row-heading">
            <div><p className="eyebrow">Featured Jobs</p><h2>Priority medical openings</h2></div>
            <a href="#/jobs" className="text-link">View all jobs</a>
          </div>
          <div className="jobs-grid">{featured.map((job) => <JobCard key={job._id || job.id} job={job} />)}</div>
        </section>
      )}

      <section className="band">
        <div className="container two-column">
          <div>
            <p className="eyebrow">Why Choose Us</p>
            <h2>Recruiter support for the roles, locations, and joining timelines that fit you.</h2>
          </div>
          <div className="check-grid">{reasons.map((item) => <div className="check-item" key={item}>{item}</div>)}</div>
        </div>
      </section>

      {latest.length > 0 && (
        <section className="container">
          <div className="section-heading row-heading">
            <div><p className="eyebrow">Latest Job Openings</p><h2>Recently posted vacancies</h2></div>
            <a href="#/jobs" className="text-link">Search more openings</a>
          </div>
          <div className="jobs-grid">{latest.map((job) => <JobCard key={job._id || job.id} job={job} />)}</div>
        </section>
      )}

      <section className="cta-section">
        <div className="container cta-inner">
          <div><p className="eyebrow light">Call To Action</p><h2>Ready to move your job search forward?</h2></div>
          <div className="cta-actions"><a href="#/jobs" className="button">Find Jobs</a><a href="#/apply" className="button secondary-light">Apply Now</a></div>
        </div>
      </section>
    </div>
  )
}
