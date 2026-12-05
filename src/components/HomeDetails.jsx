import { ClipboardCheck, Receipt, Wrench, Headphones, PhoneCall, PenLine, HardHat, Gauge } from 'lucide-react'
import SectionHeading from './SectionHeading'

// Sections moved off the azaudios.com home page to keep it short; shown on /services.

const steps = [
  { num: '1', title: 'Consultation',      text: 'Site visit or call to assess your space, needs, and existing setup.', Icon: PhoneCall },
  { num: '2', title: 'Design & Proposal', text: 'Custom system design with clear scope, equipment list, and transparent pricing.', Icon: PenLine },
  { num: '3', title: 'Installation',      text: 'Professional installation with minimal disruption and clean cable management.', Icon: HardHat },
  { num: '4', title: 'Tuning & Support',  text: 'DSP tuning, staff training, and ongoing support after handover.', Icon: Gauge },
]

const commitments = [
  {
    Icon: ClipboardCheck,
    title: 'Honest Assessment',
    text: 'We assess your real needs before recommending anything. No overselling, no equipment you do not need.',
  },
  {
    Icon: Receipt,
    title: 'Transparent Pricing',
    text: 'Every proposal is itemized with a clear equipment list and scope. You know exactly what you are paying for.',
  },
  {
    Icon: Wrench,
    title: 'Clean Installation',
    text: 'Professional cable management, organized rack build, and a system that looks as good as it sounds.',
  },
  {
    Icon: Headphones,
    title: 'Support After Handover',
    text: 'We do not disappear after installation. Remote and on-site support is available whenever you need it.',
  },
]

// Manufacturers whose equipment we specify and install. This is a statement about
// the equipment we build with — not a claim of dealer, partner, or reseller status.
const brands = [
  { name: 'JBL',        file: 'jbl.svg' },
  { name: 'QSC',        file: 'qsc.svg' },
  { name: 'Yamaha',     file: 'yamaha.svg' },
  { name: 'Shure',      file: 'shure.svg' },
  { name: 'Sennheiser', file: 'sennheiser.svg' },
  { name: 'TOA',        file: 'toa.svg' },
  { name: 'DBX',        file: 'dbx.svg' },
  { name: 'Atlas IED',  file: 'atlasied.svg' },
]

export default function HomeDetails() {
  return (
    <>
      <section className='section'>
        <div className='container'>
          <SectionHeading
            centered
            eyebrow='How It Works'
            title='From first call to final tuning'
            text='A clear, predictable four-step process on every project — no surprises.'
          />
          <div className='process-timeline hp-timeline'>
            {steps.map((step) => (
              <div key={step.num} className='process-step'>
                <div className='process-step-top'>
                  <span className='process-step-badge'>{step.num}</span>
                  <div className='process-step-vline' />
                  <div className='process-step-circle'>
                    <step.Icon size={28} strokeWidth={1.5} />
                  </div>
                </div>
                <div className='process-step-body'>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='section surface-muted'>
        <div className='container'>
          <SectionHeading
            centered
            eyebrow='Equipment Standards'
            title='Built with proven professional AV equipment'
            text='We specify established manufacturer ecosystems rather than unbranded hardware — so replacement parts, firmware updates, and service remain available for the full life of your system.'
          />
          <div className='brand-grid-clean'>
            {brands.map((brand) => (
              <div key={brand.name} className='clean-brand-tile'>
                <img src={`/brand-logos/${brand.file}`} alt={`${brand.name} logo`} loading='lazy' />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='section surface-muted'>
        <div className='container'>
          <SectionHeading
            centered
            eyebrow='Our Standards'
            title='What every project includes'
            text='Clear communication, clean work, and accountability — on every job, regardless of size.'
          />
          <div className='hp-commitments'>
            {commitments.map((c) => (
              <div key={c.title} className='hp-commitment'>
                <div className='hp-commitment-icon'>
                  <c.Icon size={22} strokeWidth={1.5} />
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
