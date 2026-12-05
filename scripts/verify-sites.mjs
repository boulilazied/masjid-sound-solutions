// Run after `npm run build`. Exits non-zero if any check fails.
import fs from 'node:fs'
import path from 'node:path'
import { SITES } from '../shared/sites.js'

const dist = path.resolve('dist')
const fail = (m) => { console.error(`FAIL: ${m}`); process.exitCode = 1 }
const read = (...p) => fs.readFileSync(path.join(dist, ...p), 'utf8')
const other = { azaudios: 'smart', smart: 'azaudios' }

for (const site of Object.values(SITES)) {
  const expect = site.routes
    .map((r) => (r === '/' ? 'index.html' : `${r.slice(1)}.html`))
    .concat(['spa.html', 'robots.txt', 'sitemap.xml'])
    .sort()
  const have = fs.readdirSync(path.join(dist, site.id)).sort()
  if (JSON.stringify(expect) !== JSON.stringify(have)) fail(`${site.id}: files [${have}] != expected [${expect}]`)

  for (const f of have.filter((x) => x.endsWith('.html') && x !== 'spa.html')) {
    const html = read(site.id, f)
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || ''
    if (!canonical.startsWith(site.origin)) fail(`${site.id}/${f}: canonical ${canonical}`)
    if (!new RegExp(`og:site_name"\\s+content="${site.brandName}"`).test(html)) fail(`${site.id}/${f}: og:site_name`)
    if (!html.includes(`data-site="${site.id}"`)) fail(`${site.id}/${f}: data-site attribute`)
    // Links to the other site's own pages must be absolute and go to the right domain.
    const otherSite = SITES[other[site.id]]
    for (const r of otherSite.routes.filter((x) => x !== '/' && !site.routes.includes(x))) {
      if (new RegExp(`href="${r}["#?]`).test(html)) fail(`${site.id}/${f}: relative link to ${r}, which belongs to ${otherSite.id}`)
    }
    if (site.id === 'smart') {
      const text = html.replace(/<script[\s\S]*?<\/script>/g, '')
      if (/Canada|province/i.test(text)) fail(`smart/${f}: Canada/province wording`)
      if (/instagram\.com|facebook\.com/i.test(text)) fail(`smart/${f}: social link on the new site`)
      if (/Call AZ Audio|AZ Audio Division|AZaudios\.com/.test(text)) fail(`smart/${f}: old brand string`)
    } else {
      const text = html.replace(/<script[\s\S]*?<\/script>/g, '')
      if (/Home Security &amp; Smart Living|Commercial Audio Solutions/.test(text)) fail(`azaudios/${f}: still advertises a moved division`)
    }
  }

  const shell = read(site.id, 'spa.html')
  if (!/<meta name="robots" content="noindex/.test(shell)) fail(`${site.id}/spa.html: must be noindex`)
  if (!shell.includes(`<title>Page Not Found — ${site.brandName}</title>`)) fail(`${site.id}/spa.html: title must be this site's not-found title`)
  if (!shell.includes(`<link rel="canonical" href="${site.origin}/"`)) fail(`${site.id}/spa.html: canonical must be this site's home`)
  if (!read(site.id, 'robots.txt').includes(`${site.origin}/sitemap.xml`)) fail(`${site.id}: robots.txt sitemap line`)
  for (const m of read(site.id, 'sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!m[1].startsWith(site.origin)) fail(`${site.id}: sitemap URL ${m[1]}`)
  }
}

for (const f of ['index.html', 'robots.txt', 'sitemap.xml']) {
  if (fs.existsSync(path.join(dist, f))) fail(`dist/${f} must not exist at the root (it would beat the host rewrites)`)
}

if (!process.exitCode) console.log('verify-sites: all checks passed')
