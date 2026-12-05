import { siteForHost } from './sites.js'

// Which site a request came from, judged by its host header (x-forwarded-host wins behind a proxy).
export function siteFromReq(req) {
  const h = req?.headers || {}
  const host = String(h['x-forwarded-host'] || h.host || '').split(',')[0].trim().split(':')[0]
  return siteForHost(host)
}

// Sender display name and subject prefix for notification emails. The mailbox itself never changes.
export function mailIdentity(site) {
  return {
    fromName: site.brandName,
    subjectTag: site.id === 'smart' ? `[${site.brandName}] ` : '',
  }
}
