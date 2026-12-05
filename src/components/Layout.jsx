import { Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import RouteSeo from './Seo'
import SiteLink from './SiteLink'
import { useSite } from '../site-context'
import { SITES, siteServingRoute } from '../../shared/sites.js'

// Canonical division names. These exact strings must match src/seo-meta.js, the JSON-LD in
// index.html / scripts/prerender.mjs, and every division card across the site.
// Links to a route served by the other site are rendered as plain links to that domain (NavItem).
const NAV = {
  azaudios: [
    { to: '/masjid-sound-solutions', label: 'Masjid Sound Solutions' },
    { to: '/event-rental-services',  label: 'Event Rental Services' },
    // Not a division: a cross-division offer for schools, listed with the services.
    { to: '/school-systems',         label: 'School Communication Systems' },
  ],
  smart: [
    { to: '/connected-home',   label: 'Home Security & Smart Living' },
    { to: '/commercial-audio', label: 'Commercial Audio Solutions' },
  ],
}

// NavLink for routes this site serves; a plain <a> to the owning domain otherwise.
function NavItem({ to, className, children }) {
  const site = useSite()
  const owner = siteServingRoute(to, site.id)
  if (owner !== site.id) return <a href={`${SITES[owner].origin}${to}`} className={className({ isActive: false })}>{children}</a>
  return <NavLink to={to} className={className}>{children}</NavLink>
}

function HamburgerIcon() {
  return (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round'>
      <path d='M4 6h16M4 12h16M4 18h16' />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round'>
      <path d='M6 18L18 6M6 6l12 12' />
    </svg>
  )
}

function ChevronDown() {
  return (
    <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' style={{ marginLeft: '3px', verticalAlign: 'middle' }}>
      <path d='M6 9l6 6 6-6' />
    </svg>
  )
}

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen]       = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const location = useLocation()
  const dropdownRef = useRef(null)
  const site = useSite()
  const serviceLinks = NAV[site.id]
  const smart = site.id === 'smart'

  useEffect(() => {
    setMenuOpen(false)
    setServicesOpen(false)
    if (!location.hash) window.scrollTo(0, 0)
  }, [location.pathname])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setServicesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const isServiceActive = serviceLinks.some(s => location.pathname === s.to)

  return (
    <div className='site-shell'>
      <RouteSeo />
      <header className='site-header'>
        <div className='container header-inner'>
          <Link to='/' className='brand'>
            {site.logo ? (
              <img src={site.logo} alt={`${site.brandName} logo`} width='214' height='136' className='brand-logo brand-logo-wide' />
            ) : (
              <span className='brand-lockup' aria-label={site.brandName}>
                {site.mark && <img src={site.mark} alt='' width='64' height='34' className='brand-mark' />}
                <em>Smart Touch</em>
              </span>
            )}
          </Link>

          <button
            className='menu-toggle'
            aria-label='Toggle navigation'
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <HamburgerIcon />}
          </button>

          <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
            <NavLink to='/' end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Home
            </NavLink>

            {/* Services dropdown — desktop */}
            <div className='nav-dropdown-wrap' ref={dropdownRef}>
              <button
                className={`nav-link nav-dropdown-btn${isServiceActive ? ' active' : ''}`}
                onClick={() => setServicesOpen(o => !o)}
                aria-expanded={servicesOpen}
              >
                Services <ChevronDown />
              </button>
              {servicesOpen && (
                <div className='nav-dropdown'>
                  {serviceLinks.map(s => (
                    <NavItem
                      key={s.to}
                      to={s.to}
                      className={({ isActive }) => isActive ? 'nav-dropdown-item active' : 'nav-dropdown-item'}
                    >
                      {s.label}
                    </NavItem>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile: show all service links flat */}
            <div className='nav-mobile-services'>
              {serviceLinks.map(s => (
                <NavItem
                  key={s.to}
                  to={s.to}
                  className={({ isActive }) => isActive ? 'nav-link nav-link-sub active' : 'nav-link nav-link-sub'}
                >
                  {s.label}
                </NavItem>
              ))}
            </div>

            {!smart && (
              <a href={SITES.smart.origin} className='nav-link'>Homes &amp; Businesses</a>
            )}

            <NavLink to='/about' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              About
            </NavLink>

            {/* Phone number — desktop header */}
            <a href='tel:+17243211106' className='nav-phone'>+1 724 321 1106</a>

            <Link to='/contact' className='button button-primary nav-cta'>
              Request a Quote
            </Link>
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className='site-footer'>
        <div className='container footer-grid'>
          <div>
            {smart ? (
              <span className='brand-lockup brand-lockup-footer' aria-label={site.brandName}>
                {site.mark && <img src={site.mark} alt='' width='64' height='34' className='brand-mark' />}
                <em>Smart Touch</em>
              </span>
            ) : (
              <img src='/logo-az-footer.webp' alt='AZ Audio Solutions logo' width='460' height='307' loading='lazy' className='footer-logo' />
            )}
            <p className='footer-copy'>
              {smart
                ? 'Smart security and automation solutions for homes and businesses across the USA.'
                : 'Professional audio solutions for masjids, schools and events across the USA and Canada.'}
            </p>
            {site.sameAs.length > 0 && (
              <div className='footer-social'>
                <a href='https://www.instagram.com/azaudiosolutions' target='_blank' rel='noreferrer' className='footer-social-link' aria-label='Instagram'>
                  <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                    <rect x='2' y='2' width='20' height='20' rx='5' ry='5'/>
                    <circle cx='12' cy='12' r='4'/>
                    <circle cx='17.5' cy='6.5' r='1' fill='currentColor' stroke='none'/>
                  </svg>
                </a>
                <a href='https://www.facebook.com/azaudiosolutions' target='_blank' rel='noreferrer' className='footer-social-link' aria-label='Facebook'>
                  <svg width='18' height='18' viewBox='0 0 24 24' fill='currentColor'>
                    <path d='M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z'/>
                  </svg>
                </a>
                {/* LinkedIn removed — linkedin.com/company/azaudiosolutions returns 404.
                    Restore this link (and the matching sameAs entry in index.html)
                    once the company page actually exists. */}
              </div>
            )}
          </div>

          <div>
            <div className='footer-heading'>Services</div>
            <ul className='footer-list'>
              {serviceLinks.map((s) => (
                <li key={s.to}><SiteLink to={s.to}>{s.label}</SiteLink></li>
              ))}
              {!smart && <li><Link to='/services'>All Services</Link></li>}
              {smart && <li><a href={SITES.azaudios.origin}>Masjids, schools &amp; events → {SITES.azaudios.brandName}</a></li>}
            </ul>
          </div>

          <div>
            <div className='footer-heading'>Contact</div>
            <ul className='footer-list'>
              <li><a href='mailto:contact@azaudios.com'>contact@azaudios.com</a></li>
              <li><a href='tel:+17243211106'>+1 724 321 1106</a></li>
              {!smart && <li><a href='tel:+17244275661'>+1 724 427 5661</a></li>}
              <li>{smart ? 'Pittsburgh, PA — USA' : 'Pittsburgh, PA — USA & Canada'}</li>
            </ul>
            <div className='footer-contact-links'>
              <a
                href='https://wa.me/17243211106'
                target='_blank'
                rel='noreferrer'
                className='footer-wa-btn'
              >
                <svg width='14' height='14' viewBox='0 0 24 24' fill='currentColor'>
                  <path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z' />
                </svg>
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className='container footer-bottom'>
          © {new Date().getFullYear()} {smart ? `${site.brandName}, ${site.legalName}` : site.brandName}. All rights reserved. <Link to='/privacy'>Privacy notice</Link>
        </div>
      </footer>
    </div>
  )
}
