export default function JobCard({ job }) {
  const jobId = job._id || job.id

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div>
          <p className="eyebrow">{job.department}</p>
          <h3>{job.title}</h3>
        </div>
        <span className="job-type">{job.jobType}</span>
      </div>
      <p className="employer-name">{job.employerName}</p>
      <dl className="job-meta">
        <div><dt>Location</dt><dd>{job.location}</dd></div>
        <div><dt>Qualification</dt><dd>{job.qualification}</dd></div>
        <div><dt>Experience</dt><dd>{job.experience}+ years</dd></div>
        <div><dt>Salary</dt><dd>{job.salary}</dd></div>
        <div><dt>Posted Date</dt><dd>{job.postedDate}</dd></div>
      </dl>
      <div className="card-actions">
        <a href={`#/job?id=${jobId}`} className="button button-small">View Details</a>
        <a href={`#/apply?jobId=${jobId}`} className="text-link">Apply Now</a>
      </div>
    </article>
  )
}
