import { useSite } from '../site-context'

// Shown above forms on the new site so a visitor sees how the two names relate before sending details.
export default function SameCompanyNote() {
  const site = useSite()
  if (site.id !== 'smart') return null
  return (
    <p className='same-company-note' style={{ fontSize: '0.9rem', color: 'var(--muted)', margin: '0 0 1rem' }}>
      {site.brandName} is the home and business division of {site.legalName}. Replies come from contact@azaudios.com.
    </p>
  )
}
