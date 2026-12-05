// Writes one static HTML file per route per site, after `vite build` (client) and
// `vite build --ssr src/entry-server.jsx --outDir dist-ssr` (server bundle):
//   dist/<siteId>/index.html, dist/<siteId>/<route>.html, dist/<siteId>/spa.html,
//   dist/<siteId>/robots.txt, dist/<siteId>/sitemap.xml
// Each page carries its route's own title, description, canonical, robots and share tags,
// the site's structured data, and the rendered page body. The client app then takes over.
//
// The shared client shell dist/index.html is removed at the end: with no file at the root,
// Vercel applies the host-scoped rewrites in vercel.json, which decide which site answers "/".
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const dist = path.join(root, 'dist')
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const { render, resolveMeta, SITES } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href)
const { HOME_PACKAGE_DETAILS } = await import(pathToFileURL(path.join(root, 'shared', 'home-packages.js')).href)

const attr = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

// Replaces the value between the two capture groups. A replacer function is used so "$" in
// content (prices such as "$6,500") is never read as a group reference.
function setTag(html, pattern, value, label, route) {
  if (!pattern.test(html)) throw new Error(`prerender: ${label} not found in index.html (route ${route})`)
  return html.replace(pattern, (_, open, close) => `${open}${value}${close}`)
}

const price = (p) => Number(p.price.replace(/[^0-9]/g, ''))

// The azaudios.com graph stays in index.html. The new site gets its own graph.
function jsonLd(site) {
  if (site.id === 'azaudios') return null
  const org = `${site.origin}/#organization`
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': org, name: site.brandName, url: site.origin,
        parentOrganization: { '@type': 'Organization', name: site.legalName },
        telephone: '+1-724-321-1106', email: 'contact@azaudios.com', areaServed: 'United States',
        ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
      },
      { '@type': 'WebSite', '@id': `${site.origin}/#website`, name: site.brandName, url: site.origin, publisher: { '@id': org } },
      {
        '@type': 'Service', name: 'Home Security & Smart Living',
        serviceType: 'Home security and smart home system design, installation, programming and integration',
        url: `${site.origin}/connected-home`, areaServed: 'United States', provider: { '@id': org },
        offers: Object.values(HOME_PACKAGE_DETAILS).map((p) => ({
          '@type': 'Offer', name: p.name, url: `${site.origin}/connected-home#packages`,
          description: 'Starting price for standard installation conditions; final scope and price are confirmed after a home survey.',
          priceSpecification: { '@type': 'PriceSpecification', minPrice: price(p), priceCurrency: 'USD' },
        })),
      },
      {
        '@type': 'Service', name: 'Commercial Audio Solutions',
        serviceType: 'Commercial audio system design, installation and tuning',
        url: `${site.origin}/commercial-audio`, areaServed: 'United States', provider: { '@id': org },
      },
    ],
  }, null, 2)
}

function pageHtml(site, route) {
  const m = resolveMeta(route, site.id)
  let html = template
  html = html.replace('<html lang="en">', `<html lang="en" data-site="${site.id}">`)
  html = setTag(html, /(<title>)[\s\S]*?(<\/title>)/, attr(m.title), 'title', route)
  html = setTag(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, attr(m.description), 'description', route)
  html = setTag(html, /(<meta name="robots" content=")[^"]*(")/, attr(m.robots), 'robots', route)
  html = setTag(html, /(<meta name="author" content=")[^"]*(")/, attr(site.brandName), 'author', route)
  html = setTag(html, /(<link rel="canonical" href=")[^"]*(")/, attr(m.canonical), 'canonical', route)
  if (site.mark) {
    html = setTag(html, /(<link rel="icon"\s+href=")[^"]*(")/, attr(site.mark), 'icon', route)
    html = setTag(html, /(<link rel="apple-touch-icon"\s+href=")[^"]*(")/, attr(site.mark), 'apple-touch-icon', route)
  }
  html = setTag(html, /(<meta property="og:site_name"\s+content=")[^"]*(")/, attr(m.siteName), 'og:site_name', route)
  for (const [key, value] of [['og:url', m.canonical], ['og:title', m.title], ['og:description', m.description], ['og:image', m.image]]) {
    html = setTag(html, new RegExp(`(<meta property="${key}"\\s+content=")[^"]*(")`), attr(value), key, route)
  }
  for (const [key, value] of [['twitter:title', m.title], ['twitter:description', m.description], ['twitter:image', m.image]]) {
    html = setTag(html, new RegExp(`(<meta name="${key}"\\s+content=")[^"]*(")`), attr(value), key, route)
  }
  const ld = jsonLd(site)
  if (ld) html = setTag(html, /(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, `\n${ld}\n`, 'json-ld', route)
  return setTag(html, /(<div id="root">)(<\/div>)/, render(route, site.id), 'root div', route)
}

for (const site of Object.values(SITES)) {
  const dir = path.join(dist, site.id)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })

  // Unknown paths (including pages that belong to the other site) fall through to this shell
  // (vercel.json catch-all). It is the site's prerendered "Page not found" with noindex metadata,
  // so crawlers that do not run JavaScript never see another site's title or an indexable canonical.
  const notFound = pageHtml(site, '/__not-found__').replace(
    /(<link rel="canonical" href=")[^"]*(")/,
    (_, open, close) => `${open}${site.origin}/${close}`,
  )
  fs.writeFileSync(path.join(dir, 'spa.html'), notFound)

  for (const route of site.routes) {
    const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
    fs.writeFileSync(path.join(dir, file), pageHtml(site, route))
    console.log(`prerendered ${site.id} ${route} -> dist/${site.id}/${file}`)
  }

  fs.writeFileSync(path.join(dir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`)
  const urls = site.routes
    .filter((r) => resolveMeta(r, site.id).robots.startsWith('index'))
    .map((r) => `  <url><loc>${site.origin}${r}</loc></url>`)
    .join('\n')
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
}

fs.rmSync(path.join(dist, 'index.html'))
