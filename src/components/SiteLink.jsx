import { Link } from 'react-router-dom'
import { SITES, siteServingRoute } from '../../shared/sites.js'
import { useSite } from '../site-context'

// Route served by this site -> client-side <Link>. Route owned by the other site -> plain <a>
// pointing at that domain.
export default function SiteLink({ to, children, ...rest }) {
  const site = useSite()
  const owner = siteServingRoute(String(to).split(/[?#]/)[0], site.id)
  if (owner === site.id) return <Link to={to} {...rest}>{children}</Link>
  return <a href={`${SITES[owner].origin}${to}`} {...rest}>{children}</a>
}
