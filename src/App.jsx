import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import PrivacyPage from './pages/PrivacyPage'
import HomePage from './pages/HomePage'
import ServicesPage from './pages/ServicesPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import MasjidSoundSolutionsPage from './pages/MasjidSoundSolutionsPage'
import CommercialAudioPage from './pages/CommercialAudioPage'
import EventRentalServicesPage from './pages/EventRentalServicesPage'
import ConnectedHomePage from './pages/ConnectedHomePage'
import AmjaPage from './pages/AmjaPage'
import SchoolSystemsPage from './pages/SchoolSystemsPage'
import SmartHomePage from './pages/SmartHomePage'
import SmartAboutPage from './pages/SmartAboutPage'
import { useSite } from './site-context'

function NotFound() {
  return (
    <section className='section page-top'>
      <div className='container'>
        <div className='eyebrow'>404</div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '0.5rem 0 1rem', letterSpacing: '-0.035em' }}>
          Page not found
        </h1>
        <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
          The page you're looking for doesn't exist.
        </p>
        <Link to='/' className='button button-primary'>Back to Home</Link>
      </div>
    </section>
  )
}

// Each site serves only the routes listed for it in shared/sites.js; everything else is NotFound.
// Moved paths (/connected-home, /commercial-audio, /home-quote, /residential-audio) are redirected
// by vercel.json on azaudios.com, so no client-side redirect is needed here.
export default function App() {
  const site = useSite()
  const smart = site.id === 'smart'
  const on = (path) => site.routes.includes(path)
  return (
    <Layout>
      <Routes>
        <Route path='/' element={smart ? <SmartHomePage /> : <HomePage />} />
        {on('/services') && <Route path='/services' element={<ServicesPage />} />}
        {on('/masjid-sound-solutions') && <Route path='/masjid-sound-solutions' element={<MasjidSoundSolutionsPage />} />}
        {on('/commercial-audio') && <Route path='/commercial-audio' element={<CommercialAudioPage />} />}
        {on('/event-rental-services') && <Route path='/event-rental-services' element={<EventRentalServicesPage />} />}
        {on('/connected-home') && <Route path='/connected-home' element={<ConnectedHomePage />} />}
        {on('/school-systems') && <Route path='/school-systems' element={<SchoolSystemsPage />} />}
        <Route path='/about' element={smart ? <SmartAboutPage /> : <AboutPage />} />
        <Route path='/privacy' element={<PrivacyPage />} />
        <Route path='/contact' element={<ContactPage />} />
        {/* Conference QR landing — renders the masjid division page. */}
        {on('/amja') && <Route path='/amja' element={<AmjaPage />} />}
        <Route path='*' element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
