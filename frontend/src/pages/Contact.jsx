import { useState } from 'react'
import { api } from '../services/api'

const initialForm = {
  fullName: '',
  email: '',
  mobile: '',
  currentLocation: '',
  interest: 'Job application support',
  message: '',
}

export function Contact() {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('Sending message...')
    setError('')

    try {
      await api.createContact(form)
      setForm(initialForm)
      setStatus('Message sent. The Star Management & Services team will contact you soon.')
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  return (
    <div className="page contact-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <p className="eyebrow light">Contact</p>
          <h1>Talk to Star Management & Services about your next healthcare role.</h1>
          <p>Send your details to our recruitment desk or reach us directly on WhatsApp and social channels.</p>
        </div>
      </section>

      <section className="container contact-layout">
        <aside className="contact-card">
          <h2>Direct Contact</h2>
          <dl>
            <div><dt>WhatsApp</dt><dd><a href="https://wa.me/919552359678" target="_blank" rel="noreferrer">+91 95523 59678</a></dd></div>
            <div><dt>Email Inbox</dt><dd><a href="mailto:starmanagement096@gmail.com">starmanagement096@gmail.com</a></dd></div>
            <div><dt>Instagram</dt><dd><a href="https://www.instagram.com/star_dr.jobs/" target="_blank" rel="noreferrer">@star_dr.jobs</a></dd></div>
            <div><dt>Facebook</dt><dd><a href="https://www.facebook.com/StarHealthcareRecruitmentConsultancy" target="_blank" rel="noreferrer">Star Management & Services</a></dd></div>
            <div><dt>LinkedIn</dt><dd><a href="https://www.linkedin.com/in/aniket-parkale-b01607226/" target="_blank" rel="noreferrer">Aniket</a></dd></div>
          </dl>
        </aside>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="section-heading compact">
            <p className="eyebrow">Candidate Enquiry</p>
            <h2>Send your details</h2>
          </div>
          <div className="form-grid">
            <label>Full Name<input value={form.fullName} onChange={(e) => update('fullName', e.target.value)} required /></label>
            <label>Email Address<input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required /></label>
            <label>Mobile Number<input value={form.mobile} onChange={(e) => update('mobile', e.target.value)} required /></label>
            <label>Current Location<input value={form.currentLocation} onChange={(e) => update('currentLocation', e.target.value)} /></label>
            <label className="full-span">Enquiry Type<select value={form.interest} onChange={(e) => update('interest', e.target.value)}><option>Job application support</option><option>Profile update</option><option>Interview follow-up</option><option>General career enquiry</option></select></label>
            <label className="full-span">Message<textarea rows="6" value={form.message} onChange={(e) => update('message', e.target.value)} required /></label>
          </div>
          {error && <p className="status-message error">{error}</p>}
          {status && <p className="status-message">{status}</p>}
          <button className="button" type="submit">Send Message</button>
        </form>
      </section>
    </div>
  )
}
