import { useState } from 'react'
import logo from '../assets/Startmanagement_logo.png';


const links = [
  ['#/jobs', 'Jobs'],
  ['#/about', 'About'],
  ['#/contact', 'Contact'],
]

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><img src={logo} alt="Start Management" /></span>
          <span>
            <strong>Star Management & Services</strong>
            <small>Medical Recruitment</small>
          </span>
        </a>
        <button className="menu-toggle" type="button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          <span />
          <span />
          <span />
        </button>
        <nav className={open ? 'nav-open' : ''}>
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a href="#/apply" className="button button-small secondary" onClick={() => setOpen(false)}>Apply</a>
        </nav>
      </div>
    </header>
  )
}
