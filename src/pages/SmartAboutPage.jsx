import { useSite } from '../site-context'
import SiteLink from '../components/SiteLink'

// Facts only: nothing here is a claim the owner has not already published (no years in business,
// counts, licences or reviews).
export default function SmartAboutPage() {
  const site = useSite()
  return (
    <section className='section page-top'>
      <div className='container'>
        <div className='eyebrow'>About</div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', letterSpacing: '-0.035em', margin: '0.5rem 0 1rem' }}>
          About {site.brandName}
        </h1>
        <p>
          {site.brandName} is the home and business division of {site.legalName}, based in Pittsburgh, PA. We install
          smart security and automation systems for homes and businesses in the USA.
        </p>
        <p>Every project starts with a free consultation and an itemized proposal.</p>
        <p>
          {site.legalName} also builds sound systems for masjids and schools and rents event audio.{' '}
          <a href='https://azaudios.com'>Masjids, schools and event rentals → AZ Audio Solutions</a>
        </p>
        <SiteLink to='/contact' className='button button-primary'>Contact us</SiteLink>
      </div>
    </section>
  )
}
