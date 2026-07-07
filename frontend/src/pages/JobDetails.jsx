import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { skillOptions } from '../data/siteData'
import { api } from '../services/api'
import { subscribeToRealtimeChanges } from '../services/realtime'

export function JobDetails() {
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')
  const [job, setJob] = useState(null)
  const [error, setError] = useState('')

  const loadJob = useCallback(async () => {
    if (!id) return
    setError('')
    const data = await api.getJob(id)
    setJob(data)
  }, [id])

  useEffect(() => {
    let active = true

    if (id) {
      api.getJob(id)
        .then((data) => {
          if (!active) return
          setJob(data)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setJob(null)
          setError(err.message)
        })
    }

    const unsubscribe = subscribeToRealtimeChanges((event) => {
      if (event.resource !== 'jobs' || !active) return
      if (event.data?.id && event.data.id !== id) return
      loadJob().catch((err) => {
        setJob(null)
        setError(err.message)
      })
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [id, loadJob])

  if (!id) {
    return <div className="page"><section className="container content-stack"><p className="status-message error">No job selected.</p></section></div>
  }

  if (error) {
    return <div className="page"><section className="container content-stack"><p className="status-message error">{error}</p></section></div>
  }

  if (!job) {
    return <div className="page"><section className="container content-stack"><p className="status-message">Loading job details...</p></section></div>
  }

  const fields = [
    ['Workplace', job.employerName],
    ['State', job.state],
    ['City', job.city],
    ['Department', job.department],
    ['Job Type', job.jobType],
    ['Career Level', job.careerLevel],
    ['Required Qualification', job.qualification],
    ['Required Experience', `${job.experience}+ years`],
    ['Salary Range', job.salary],
    ['Gender Preference', job.gender],
    ['Industry Type', job.industry],
    ['Vacancies', job.vacancies],
  ]
  const applyHref = `#/apply?jobId=${job._id || job.id}`

  return (
    <div className="page job-details-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <p className="eyebrow light">Job Details</p>
          <h1>{job.title}</h1>
          <p>{job.employerName} | {job.location}</p>
          <div className="hero-actions"><a href={applyHref} className="button">Apply Now</a><a href="#/jobs" className="button ghost-light">Back to Jobs</a></div>
        </div>
      </section>
      <section className="container detail-layout">
        <article className="detail-main">
          <div className="section-heading compact"><p className="eyebrow">Vacancy Information</p><h2>Complete role details</h2></div>
          <dl className="detail-grid">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Not specified'}</dd></div>)}</dl>
          <section><h2>Job Description</h2><p>{job.description}</p></section>
          <section><h2>Required Skills</h2><div className="tag-cloud">{(job.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div></section>
          <section><h2>Benefits</h2><ul className="clean-list">{(job.benefits || []).map((item) => <li key={item}>{item}</li>)}</ul></section>
          <div className="center-actions"><a href={applyHref} className="button">Apply Now</a></div>
        </article>
        <aside className="skills-panel">
          <h2>Skills Section</h2>
          <div className="tag-cloud vertical">{skillOptions.map((skill) => <span key={skill} className={(job.skills || []).includes(skill) ? 'active' : ''}>{skill}</span>)}</div>
        </aside>
      </section>
    </div>
  )
}
