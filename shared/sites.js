export const AZ_ORIGIN = 'https://azaudios.com'
export const SMART_ORIGIN = 'https://azsmarttouch.com'

export const SITES = {
  azaudios: {
    id: 'azaudios',
    origin: AZ_ORIGIN,
    brandName: 'AZ Audio Solutions',
    legalName: 'AZ Audio Solutions LLC',
    routes: ['/', '/services', '/masjid-sound-solutions', '/event-rental-services', '/school-systems', '/about', '/privacy', '/contact', '/amja'],
    logo: '/logo-az-header.webp',
    ogImage: '/logo-az.png',
    sameAs: ['https://www.instagram.com/azaudiosolutions', 'https://www.facebook.com/azaudiosolutions'],
  },
  smart: {
    id: 'smart',
    origin: SMART_ORIGIN,
    brandName: 'AZ Smart Touch',
    legalName: 'AZ Audio Solutions LLC',
    routes: ['/', '/connected-home', '/commercial-audio', '/about', '/privacy', '/contact'],
    logo: null,
    // Gold AZ mark cropped from the AZ Audio Solutions logo (owner: "use the same as az"); the logo
    // itself reads "AZ Audio Solutions", so only the mark is used, beside the text "Smart Touch".
    mark: '/smart-logo-mark.png',
    ogImage: '/smart-home/hero-home.jpg',
    sameAs: [], // filled when AZ Smart Touch profiles exist
  },
}

export function siteForHost(host, override) {
  if (override && SITES[override]) return SITES[override]
  return /(^|\.)azsmarttouch\.com$/i.test(String(host || '')) ? SITES.smart : SITES.azaudios
}

export function siteServingRoute(path, preferId) {
  if (SITES[preferId].routes.includes(path)) return preferId
  return Object.values(SITES).find((s) => s.routes.includes(path))?.id ?? preferId
}
