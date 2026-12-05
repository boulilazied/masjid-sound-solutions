import { Mic2 } from 'lucide-react'
import DivisionPage from '../components/DivisionPage'
import HomeDetails from '../components/HomeDetails'
import { SITES } from '../../shared/sites.js'

const divisions = [
  {
    title: 'Masjid Sound Solutions',
    path: '/masjid-sound-solutions',
    subtitle: 'Dedicated AZ Audio division for masjid audio clarity',
    logo: '/az-masjid-audio-logo-clean.png',
    points: [
      'Prayer hall audio system design and upgrades',
      'Khutba intelligibility improvement',
      'Wireless microphone and podium microphone setup',
      'DSP tuning, delay, EQ, and feedback control',
      "Women's section, classroom, and overflow audio zones"
    ]
  },
  {
    title: 'Event Rental Services',
    path: '/event-rental-services',
    subtitle: 'Temporary audio systems for events and gatherings',
    Icon: Mic2,
    points: [
      'Portable PA speaker rental',
      'Wireless microphone rental',
      'Mixer and sound setup support',
      'Small to mid-size event sound reinforcement',
      'Setup, testing, and breakdown support'
    ]
  }
]

export default function ServicesPage() {
  return (
    <>
      <DivisionPage
        eyebrow='Services'
        title='Audio services from AZ Audio Solutions'
        text='Built around different customer needs: masjids, schools and events. Homes and businesses are served by our sister brand, AZ Smart Touch.'
        divisions={divisions}
      />
      <section className='section'>
        <div className='container'>
          <p style={{ textAlign: 'center' }}>
            Looking for security, automation or sound for a home or business?{' '}
            <a href={SITES.smart.origin}>Visit {SITES.smart.brandName}</a>.
          </p>
        </div>
      </section>
      <HomeDetails />
    </>
  )
}
