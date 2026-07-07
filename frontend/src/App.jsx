import './App.css'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { About } from './pages/About'
import { AdminConsole } from './pages/AdminConsole'
import { CandidateApplication } from './pages/CandidateApplication'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { JobDetails } from './pages/JobDetails'
import { JobListings } from './pages/JobListings'

function SuccessPage() {
  return (
    <div className="success-page">
      <div className="success-card">
        <h1>Submitted successfully</h1>
        <p>Your information has been received. The Star Recruiters team will review your details and contact you for the next step.</p>
        <div className="center-actions">
          <a href="#/jobs" className="button">View Jobs</a>
          <a href="#/contact" className="button outline">Contact Team</a>
        </div>
      </div>
    </div>
  )
}

function AppShell() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/sr-admin-console')

  return (
    <div className={isAdminRoute ? 'app-root admin-root' : 'app-root'}>
      {!isAdminRoute && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/jobs" element={<JobListings />} />
          <Route path="/job" element={<JobDetails />} />
          <Route path="/apply" element={<CandidateApplication />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/sr-admin-console/*" element={<AdminConsole />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  )
}

function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}

export default App
