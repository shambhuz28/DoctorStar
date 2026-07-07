import logo from '../assets/Startmanagement_logo.png';


export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <a href="#/" className="brand footer-brand">
            <span className="brand-mark"><img src={logo} alt="Start Management" /></span>
            <span>
              <strong>Star Managaement & Services</strong>
              <small>Medical Recruitment</small>
            </span>
          </a>
          <p>Candidate-focused medical recruitment support for doctors, nurses, clinical staff, and healthcare professionals across India.</p>
        </div>
        <div>
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li><a href="#/">Home</a></li>
            <li><a href="#/jobs">Job Listings</a></li>
            <li><a href="#/contact">Contact</a></li>
          </ul>
        </div>
        <div>
          <h3>Contact Information</h3>
          <p>Star Management & Services</p>
          <p>WhatsApp: <a href="https://wa.me/919552359678" target="_blank" rel="noreferrer">+91 95523 59678</a></p>
          <p>Email: <a href="mailto:starmanagement096@gmail.com">starmanagement096@gmail.com</a></p>
        </div>
        <div>
          <h3>Social Links</h3>
          <div className="social-links">
            <a href="https://www.instagram.com/star_dr.jobs/" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/StarHealthcareRecruitmentConsultancy" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://www.linkedin.com/in/aniket-p-stars-b01607226/recent-activity/all/" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">(c) {new Date().getFullYear()} Star Management & Services. All rights reserved.</div>
    </footer>
  )
}
