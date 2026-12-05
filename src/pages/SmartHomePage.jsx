import { Cctv, Siren, Volume2, LockKeyhole, Lightbulb, Thermometer, BatteryCharging, Warehouse, Phone } from 'lucide-react'
import SiteLink from '../components/SiteLink'
import { HOME_PACKAGE_DETAILS } from '../../shared/home-packages.js'

// Wording follows the owner's AZ Smart Touch flyer (headline, tagline, service names, the battery
// backup line) plus package names and prices already published on /connected-home.
// Promotion printed on the owner's flyer ("Use Code: AZSAVE27 when you call to get a discount!").
const DISCOUNT_CODE = 'AZSAVE27'

const MAIN = [
  { Icon: Cctv, label: 'Security Cameras' },
  { Icon: Siren, label: 'Alarm System' },
  { Icon: Volume2, label: 'Sound System' },
]

const MORE = [
  { Icon: LockKeyhole, label: 'Smart Door Lock' },
  { Icon: Lightbulb, label: 'Smart Lights' },
  { Icon: Thermometer, label: 'Smart Thermostat' },
  { Icon: BatteryCharging, label: 'Battery Backup', note: 'Keeps your system running even if power is out.' },
  { Icon: Warehouse, label: 'Smart Garage' },
]

export default function SmartHomePage() {
  return (
    <>
      <section className='smart-hero'>
        <div className='container'>
          <div className='smart-hero-copy'>
            <h1>Smart Security &amp; Automation Solutions for Homes &amp; Businesses</h1>
            <p className='smart-hero-sub'>Protect your home and your business.</p>
            <div className='smart-hero-actions'>
              <a href='tel:+17243211106' className='button button-gold'>
                <Phone size={18} aria-hidden='true' /> Call 724 321 1106
              </a>
              <SiteLink to='/contact' className='button button-outline-light'>Contact us today</SiteLink>
            </div>
            <p className='smart-code'>
              Use code <strong>{DISCOUNT_CODE}</strong> when you call to get a discount!
            </p>
          </div>
        </div>
      </section>

      <section className='section'>
        <div className='container'>
          <ul className='smart-tiles smart-tiles-main'>
            {MAIN.map(({ Icon, label }) => (
              <li key={label} className='smart-tile'>
                <Icon size={40} strokeWidth={1.6} aria-hidden='true' />
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <h2 className='smart-more-title'>More smart solutions for homes &amp; businesses</h2>
          <ul className='smart-tiles'>
            {MORE.map(({ Icon, label, note }) => (
              <li key={label} className='smart-tile'>
                <Icon size={34} strokeWidth={1.6} aria-hidden='true' />
                <span>{label}</span>
                {note && <small>{note}</small>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className='section surface-muted'>
        <div className='container smart-split'>
          <div>
            <h2>For your home</h2>
            <p style={{ color: 'var(--muted)' }}>
              Professionally installed security and smart living packages, with a free consultation and an itemized proposal.
            </p>
            <ul className='smart-package-list'>
              {Object.values(HOME_PACKAGE_DETAILS).map((p) => (
                <li key={p.short}>
                  <strong>{p.name}</strong> <span className='smart-price'>{p.price}</span>
                  <span>{p.summary}</span>
                </li>
              ))}
            </ul>
            <SiteLink to='/connected-home' className='button button-primary'>See the home packages</SiteLink>
          </div>
          <div>
            <h2>For your business</h2>
            <p style={{ color: 'var(--muted)' }}>
              Professional audio systems for offices, retail spaces and community centers, reliable and easy to operate.
            </p>
            <SiteLink to='/commercial-audio' className='button button-primary'>See commercial audio</SiteLink>
          </div>
        </div>
      </section>
    </>
  )
}
