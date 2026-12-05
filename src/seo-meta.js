import { SITES } from '../shared/sites.js'

const NOT_FOUND = {
  azaudios: {
    title: 'Page Not Found — AZ Audio Solutions',
    description:
      'This page does not exist. Browse AZ Audio Solutions for masjid, school and event audio system design and installation.',
  },
  smart: {
    title: 'Page Not Found — AZ Smart Touch',
    description:
      'This page does not exist. Browse AZ Smart Touch for smart security and automation solutions for homes and businesses.',
  },
}

// Per-route SEO metadata, one table per site. Also read at build time by scripts/prerender.mjs.
// Image and canonical overrides are site-relative ("/x"); resolveMeta prefixes the site origin.
export const META = {
  azaudios: {
    '/': {
      title: 'AZ Audio Solutions | Professional Audio Systems for Masjids, Schools & Events',
      description:
        'AZ Audio Solutions provides professional audio system design, installation, DSP tuning, acoustic optimization and multi-zone audio control for masjids, schools and events throughout the USA and Canada.',
    },
    '/masjid-sound-solutions': {
      title: 'Masjid Sound Solutions — A Division of AZ Audio Solutions',
      description:
        'Masjid Sound Solutions, a division of AZ Audio Solutions: specialized masjid audio design, khutba intelligibility, speaker coverage optimization, DSP tuning and multi-zone control across the USA and Canada.',
    },
    '/event-rental-services': {
      title: 'Event Rental Services — A Division of AZ Audio Solutions',
      description:
        'Event Rental Services by AZ Audio Solutions: portable PA systems, wireless microphones, mixers, speakers and temporary audio support for events and gatherings.',
    },
    '/school-systems': {
      title: 'School Sound, Intercom & Security Systems — AZ Audio Solutions',
      description:
        'School communication systems by AZ Audio Solutions: multi-zone PA and automatic bells, classroom IP intercom with paging, and IP video security, designed, installed and programmed on one network with staff training.',
    },
    '/services': {
      title: 'Audio Services — AZ Audio Solutions',
      description:
        'Explore the service divisions of AZ Audio Solutions: masjid and event audio system design and installation, and school communication systems. Homes and businesses are served by AZ Smart Touch.',
    },
    '/about': {
      title: 'About AZ Audio Solutions',
      description:
        'AZ Audio Solutions specializes in professional audio system design, installation, DSP tuning, acoustic optimization and multi-zone audio control for masjids, schools and events across North America.',
    },
    '/privacy': {
      title: 'Privacy Notice — AZ Audio Solutions',
      description: 'How AZ Audio Solutions handles website inquiries and how to contact us about your information.',
    },
    '/contact': {
      title: 'Contact AZ Audio Solutions',
      description:
        'Contact AZ Audio Solutions for professional audio system design, installation and support for masjids, schools and events across the USA and Canada.',
    },
    // Conference QR alias. Known (so it gets a real title instead of the soft-404 metadata) but
    // deliberately noindex, with its canonical pointing at /masjid-sound-solutions — the page whose
    // content it renders and the URL the printed collateral actually encodes.
    '/amja': {
      title: 'Masjid Sound Solutions — A Division of AZ Audio Solutions',
      description:
        'Free audio consultation for your masjid: tell us about your space and we will send you the Masjid Sound Guide.',
      robots: 'noindex, nofollow',
      canonical: '/masjid-sound-solutions',
    },
  },
  smart: {
    '/': {
      title: 'AZ Smart Touch | Smart Security & Automation Solutions for Homes & Businesses',
      description:
        'AZ Smart Touch: smart security and automation solutions for homes and businesses. Security cameras, alarm systems, sound systems, smart door locks, lights, thermostats, battery backup and smart garage. Home packages from $6,500.',
    },
    '/connected-home': {
      title: 'Home Security & Smart Living — AZ Smart Touch',
      description:
        'Home Security & Smart Living by AZ Smart Touch: professionally installed cameras, alarm sensors, smart locks, video doorbells, lighting, climate and garage control, with optional whole-home audio. Essential, Plus and Complete packages from $6,500.',
      image: '/home-offer/share-home.jpg',
    },
    '/commercial-audio': {
      title: 'Commercial Audio Solutions — AZ Smart Touch',
      description:
        'Commercial Audio Solutions by AZ Smart Touch: professional sound for offices, retail spaces and community centers, including paging and conferencing.',
    },
    '/about': {
      title: 'About AZ Smart Touch',
      description:
        'AZ Smart Touch is the home and business division of AZ Audio Solutions LLC, based in Pittsburgh, PA, installing smart security and automation systems in the USA.',
    },
    '/privacy': {
      title: 'Privacy Notice — AZ Smart Touch',
      description:
        'How AZ Smart Touch, operated by AZ Audio Solutions LLC, handles website inquiries and how to contact us about your information.',
    },
    '/contact': {
      title: 'Contact AZ Smart Touch',
      description:
        'Contact AZ Smart Touch for smart security and automation solutions for homes and businesses in the USA.',
    },
  },
}

const abs = (origin, v) => (v && v.startsWith('/') ? `${origin}${v}` : v)

// Resolved head values for a path on a site: shared by the client effect and the build-time prerender.
export function resolveMeta(pathname, siteId = 'azaudios') {
  const site = SITES[siteId]
  const table = META[siteId]
  const known = site.routes.includes(pathname) && Object.prototype.hasOwnProperty.call(table, pathname)
  const meta = known ? table[pathname] : NOT_FOUND[siteId]
  const defaultCanonical = pathname === '/' ? `${site.origin}/` : `${site.origin}${pathname}`
  return {
    title: meta.title,
    description: meta.description,
    canonical: abs(site.origin, meta.canonical) || defaultCanonical,
    robots: meta.robots || (known ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'),
    image: abs(site.origin, meta.image) || `${site.origin}${site.ogImage}`,
    siteName: site.brandName,
  }
}
