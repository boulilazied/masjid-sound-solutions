// Post-deploy checks against the real domains. usage: node scripts/check-live.mjs
const AZ = 'https://azaudios.com'
const SM = 'https://azsmarttouch.com'
let bad = 0
const check = (ok, msg) => {
  if (!ok) { bad++; console.error(`FAIL: ${msg}`) } else console.log(`ok:   ${msg}`)
}
const get = (u) => fetch(u, { redirect: 'manual' })
const text = async (u) => (await get(u)).text()

// 1. Moved paths redirect once, with 301, query string kept.
for (const [path, dest] of [
  ['/connected-home?service=connected-home&package=plus', `${SM}/connected-home?service=connected-home&package=plus`],
  ['/commercial-audio', `${SM}/commercial-audio`],
  ['/home-quote', `${SM}/home-quote`],
  ['/residential-audio', `${SM}/connected-home`],
]) {
  const r = await get(`${AZ}${path}`)
  check(r.status === 301 && r.headers.get('location') === dest, `${AZ}${path} -> 301 ${dest} (got ${r.status} ${r.headers.get('location')})`)
}

// 2. Each domain serves its own pages, titles and canonicals.
for (const [origin, route, titlePart] of [
  [SM, '/', 'AZ Smart Touch'], [SM, '/connected-home', 'AZ Smart Touch'], [SM, '/commercial-audio', 'AZ Smart Touch'],
  [SM, '/about', 'AZ Smart Touch'], [SM, '/contact', 'AZ Smart Touch'],
  [AZ, '/', 'AZ Audio Solutions'], [AZ, '/masjid-sound-solutions', 'Masjid'], [AZ, '/school-systems', 'School'],
  [AZ, '/event-rental-services', 'Event'], [AZ, '/services', 'AZ Audio Solutions'], [AZ, '/about', 'AZ Audio Solutions'],
]) {
  const r = await get(`${origin}${route}`)
  const html = await r.text()
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || ''
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || ''
  check(r.status === 200 && title.includes(titlePart) && canonical === `${origin}${route === '/' ? '/' : route}`,
    `${origin}${route} -> 200, title has "${titlePart}", canonical ok (got ${r.status} "${title.slice(0, 50)}" ${canonical})`)
}

// 3. Pages that belong to the other site are 404 pages (noindex), not copies.
for (const [origin, route] of [[SM, '/masjid-sound-solutions'], [SM, '/school-systems'], [AZ, '/zzz-not-a-page']]) {
  const html = await text(`${origin}${route}`)
  check(/<meta name="robots" content="noindex/.test(html) && /Page Not Found/.test(html), `${origin}${route} is a noindex "Page Not Found" page`)
}

// 4. robots.txt and sitemap.xml are per site.
for (const [origin, other] of [[AZ, SM], [SM, AZ]]) {
  const robots = await text(`${origin}/robots.txt`)
  check(robots.includes(`${origin}/sitemap.xml`) && !robots.includes(other), `${origin}/robots.txt points at its own sitemap`)
  const sitemap = await text(`${origin}/sitemap.xml`)
  check(sitemap.includes(`<loc>${origin}/</loc>`) && !sitemap.includes(other), `${origin}/sitemap.xml lists only its own URLs`)
}

// 5. www works on the new domain.
try {
  const www = await get('https://www.azsmarttouch.com/')
  check([200, 301, 308].includes(www.status), `www.azsmarttouch.com answers (got ${www.status})`)
} catch (e) {
  check(false, `www.azsmarttouch.com did not answer over HTTPS (${e.cause?.code || e.message}); its certificate may not be issued yet`)
}

process.exit(bad ? 1 : 0)
