import { Link } from 'react-router-dom'
import { HouseWifi, Mic2, GraduationCap, BookOpen } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import MasjidIcon from '../components/MasjidIcon'
import { SITES } from '../../shared/sites.js'

// Short home page: hero, services, work, expertise, call to action. Process, equipment standards
// and project commitments live on /services (components/HomeDetails.jsx). Homes and businesses are
// served by AZ Smart Touch (linked from the hero and the header).
const divisions = [
  {
    title: 'Masjid Sound Solutions',
    path: '/masjid-sound-solutions',
    Icon: MasjidIcon,
    featured: true,
    text: 'Specialized masjid audio design, khutba intelligibility improvement, speaker coverage optimization, DSP tuning, and volunteer-friendly controls.'
  },
  {
    title: 'School Communication Systems',
    path: '/school-systems',
    Icon: GraduationCap,
    text: 'Multi-zone PA and automatic bells, classroom IP intercom with paging, and IP video security, designed, installed and programmed on one network with staff training.'
  },
  {
    title: 'Event Rental Services',
    path: '/event-rental-services',
    Icon: Mic2,
    text: 'Portable PA systems, wireless microphones, mixers, speakers, and temporary audio support for events and gatherings.'
  }
]

// Installation photography only. Illustrative home artwork is not customer proof.
const work = [
  { img: '/home/work-mics.jpg', title: 'Khutba microphones',  text: 'Podium and wireless mics set for speech clarity in a live prayer hall.' },
  { img: '/home/work-rack.jpg', title: 'Equipment rack build', text: 'Organised, labelled rack with clean cable management and serviceable layout.' },
  { img: '/home/work-app.jpg',  title: 'Zone control in hand', text: 'Per-zone source and volume control from a phone on the local network.' },
]

export default function HomePage() {
  return (
    <>
      <section className='hp-hero hp-hero-modern'>
        <div className='container hp-modern-grid'>
        <div className='hp-hero-inner'>
          <div className='hp-hero-eyebrow'>Professional Audio Systems · USA &amp; Canada</div>
          <h1>AZ Audio Solutions</h1>
          <p className='hp-hero-slogan'>Premium Quality. Affordable Cost.</p>
          <p className='hp-hero-lead'>
            Professional audio solutions for masjids, schools and events. We design, install,
            tune and support systems that sound clear and stay easy to use.
          </p>
          <div className='hp-hero-actions'>
            <Link to='/contact' className='hp-btn hp-btn-gold'>Request a Quote</Link>
            <a href='#divisions' className='hp-btn hp-btn-ghost'>View Services</a>
          </div>

          <div className='hp-hero-chips'>
            {divisions.map((d) => (
              <Link to={d.path} key={d.title} className='hp-hero-chip'>
                <d.Icon size={17} strokeWidth={1.6} />
                <span>{d.title}</span>
              </Link>
            ))}
          </div>
        </div>
        <figure className='hp-modern-visual'>
          <img src='/home-offer/audio-installation-v1.webp' alt='Illustrative professional audio installation with digital mixer, equipment rack, microphones and installed speakers' width='1536' height='1024' fetchPriority='high' />
          <figcaption>AI-generated illustration of an audio installation. Explore our services for your space.</figcaption>
          <a href={SITES.smart.origin} className='hp-home-offer-link'><HouseWifi size={20} aria-hidden='true' /><span>For homes &amp; businesses<strong>Smart security &amp; automation → {SITES.smart.brandName}</strong></span></a>
        </figure>
        </div>
      </section>

      <section className='section surface-muted' id='divisions'>
        <div className='container'>
          <SectionHeading
            centered
            eyebrow='Our Services'
            title='Choose the audio service you need'
            text='AZ Audio Solutions is organized into clear divisions so each customer quickly finds the right service.'
          />
          <div className='division-tabs'>
            {divisions.map((division, i) => (
              <Link to={division.path} className='division-tab' key={division.title}>
                <span className='division-tab-index'>{String(i + 1).padStart(2, '0')}</span>
                <div className='division-tab-icon'>
                  <division.Icon size={26} strokeWidth={1.5} />
                </div>
                <h3>{division.title}</h3>
                <p>{division.text}</p>
                <span className='division-tab-cta'>{division.cta || 'Learn more →'}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className='section surface-muted'>
        <div className='container'>
          <SectionHeading
            centered
            eyebrow='Our Work'
            title='Systems we have designed, installed and tuned'
            text='Photographs from real installations — prayer hall microphones, equipment racks and zone controls.'
          />
          <div className='hp-work-grid'>
            {work.map((w) => (
              <figure className='hp-work-card' key={w.title}>
                <img src={w.img} alt={w.title} loading='lazy' />
                <figcaption>
                  <strong>{w.title}</strong>
                  <span>{w.text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className='hp-credentials'>
        <div className='container'>
          <div className='hp-cred-header'>
            <div className='eyebrow eyebrow-light'>Our Expertise</div>
            <h2>Two disciplines most AV companies don't have in-house.</h2>
            <p>Engineering precision and deep masjid knowledge — both on every project.</p>
          </div>
          <div className='hp-cred-grid'>
            <div className='hp-cred-card'>
              <div className='hp-cred-icon'>
                <GraduationCap size={28} strokeWidth={1.5} />
              </div>
              <div className='hp-cred-tag'>Signal Treatment Engineer</div>
              <h3>Master's Degree in Signal Processing</h3>
              <p>
                Our lead engineer holds a master's degree in signal treatment. DSP configuration,
                room analysis, speaker placement, and acoustic tuning are backed by technical
                engineering — not trial and error.
              </p>
            </div>
            <div className='hp-cred-card'>
              <div className='hp-cred-icon'>
                <BookOpen size={28} strokeWidth={1.5} />
              </div>
              <div className='hp-cred-tag'>In-House Masjid Expertise</div>
              <h3>Imam with Deep Prayer Hall Knowledge</h3>
              <p>
                Our team includes a practicing imam who understands the real audio needs of khutba,
                salat, and community events — from the person who actually leads the prayer, not
                just someone who has measured a room.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className='section cta-band'>
        <div className='container cta-inner'>
          <div>
            <div className='eyebrow eyebrow-light'>Ready to improve your sound?</div>
            <h2>Book a consultation and get a practical recommendation</h2>
            <p>
              Tell us about your space, event, or installation need. We will recommend a clear next
              step and the right equipment direction.
            </p>
          </div>
          <Link to='/contact' className='button button-primary button-light'>Request a Quote</Link>
        </div>
      </section>
    </>
  )
}
