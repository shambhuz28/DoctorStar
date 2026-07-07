import { specialties } from '../data/siteData'

const services = ['Career Matching', 'Profile Screening', 'Interview Coordination']
const team = ['Healthcare recruiter desk', 'Candidate verification team', 'Application coordination team', 'Joining follow-up team']
const candidateReasons = ['Relevant medical openings', 'Specialty-wise profile mapping', 'Confidential career support', 'Offer and joining follow-up']

export function About() {
  return (
    <div className="page about-page">
      
     <section className="page-hero compact-hero">
  <div className="container">
    <p className="eyebrow light">About Us</p>
    <h1>Connecting Hospitals With Qualified Doctors Across India.</h1>
    <p>
      Star Management & Services is a trusted doctor placement consultancy
      helping hospitals recruit skilled healthcare professionals and supporting
      doctors in finding rewarding career opportunities nationwide.
    </p>
  </div>
</section>
      <section className="container content-stack">
        <article className="content-panel">
          <h2>Company Overview</h2>
          <br />
          <p>

            Star Management & Services is a Doctors Provider Consultancy with more
            than 3 years of experience in the medical recruitment industry. We work
            across India and have established strong relationships with hospitals and
            doctors nationwide.
          </p>

          <p>
            Our experienced team enables us to provide fast, reliable, and professional
            recruitment services. We are committed to helping hospital owners find
            qualified medical professionals and assisting doctors in achieving their
            career goals.
          </p>
        </article> 
               <div className="card-grid two">
  <article className="info-card">
    <h3>Mission</h3>
    <p>
      To connect hospitals with qualified healthcare professionals and help
      doctors build successful careers through efficient, transparent, and
      reliable recruitment services.
    </p>
  </article>

  <article className="info-card">
    <h3>Vision</h3>
    <p>
      To become one of India's most trusted doctor placement and healthcare
      staffing consultancies by delivering quality recruitment solutions across
      the healthcare sector.
    </p>
  </article>
</div>
<article className="metric-banner">
  <strong>5+ Years</strong>
  <span>
    Serving hospitals and doctors across India with professional healthcare
    recruitment and staffing solutions.
  </span>
</article> 
    <section className="content-panel">
  <div className="section-heading">
    <p className="eyebrow">Why Choose Us</p>
    <h2>Millions of Opportunities Across India</h2>
  </div>

  <p>
    We provide access to vacancies in private hospitals across India. Based on
    your education, specialization, and experience, we help you discover
    suitable opportunities with competitive salary packages.
  </p>

  <p>
    Whether you are a fresher or an experienced doctor, our team works to match
    your profile with the right hospital and position while ensuring a smooth
    recruitment process.
  </p>
</section>
       <section><div className="section-heading"><p className="eyebrow">Services Offered</p><h2>Focused candidate recruitment services</h2></div><div className="card-grid three">{services.map((item) => <article className="info-card" key={item}><h3>{item}</h3><p>Dedicated screening, recruiter coordination, interview updates, and joining support for {item.toLowerCase()}.</p></article>)}</div></section>
        <section><div className="section-heading"><p className="eyebrow">Available Specializations</p><h2>Profiles we support</h2></div><div className="tag-cloud">{specialties.map((item) => <span key={item}>{item}</span>)}</div></section>
        <section className="two-column"><div><p className="eyebrow">Team Information</p><h2>Coordinated teams for faster candidate movement</h2></div><div className="list-panel">{team.map((item) => <p key={item}>{item}</p>)}</div></section>
        <section className="two-column"><div><p className="eyebrow">Why Candidates Choose Us</p><h2>Recruiter support that respects career goals and joining timelines.</h2></div><div className="check-grid">{candidateReasons.map((item) => <div className="check-item" key={item}>{item}</div>)}</div></section>
        <div className="center-actions"><a href="#/jobs" className="button">Search Jobs</a><a href="#/contact" className="button outline">Contact Us</a></div>
      </section>
    </div>
  )
}
