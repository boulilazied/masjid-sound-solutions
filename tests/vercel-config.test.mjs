import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { SITES } from '../shared/sites.js'

const cfg = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
const file = (r) => (r === '/' ? 'index.html' : `${r.slice(1)}.html`)
const hostOf = (r) => r.has?.find((h) => h.type === 'host')?.value
const smartRewrites = cfg.rewrites.filter((r) => /azsmarttouch/.test(hostOf(r) || ''))
const defaultRewrites = cfg.rewrites.filter((r) => !r.has)
const groups = [['smart', smartRewrites], ['azaudios', defaultRewrites]]

test('every route of each site has a rewrite to its own folder', () => {
  for (const [id, rewrites] of groups)
    for (const route of SITES[id].routes)
      assert.ok(rewrites.some((r) => r.source === route && r.destination === `/${id}/${file(route)}`), `${id} ${route}`)
})

test('each site serves its own robots.txt and sitemap.xml', () => {
  for (const [id, rewrites] of groups)
    for (const f of ['robots.txt', 'sitemap.xml'])
      assert.ok(rewrites.some((r) => r.source === `/${f}` && r.destination === `/${id}/${f}`), `${id} ${f}`)
})

test('catch-all rewrites come last within their group; smart rules precede the default rules', () => {
  const last = (a) => a[a.length - 1]
  assert.equal(last(smartRewrites).destination, '/smart/spa.html')
  assert.equal(last(defaultRewrites).destination, '/azaudios/spa.html')
  assert.ok(cfg.rewrites.indexOf(last(smartRewrites)) < cfg.rewrites.indexOf(defaultRewrites[0]))
})

test('host patterns escape their dots', () => {
  for (const r of [...cfg.rewrites, ...cfg.redirects]) if (hostOf(r)) assert.match(hostOf(r), /\\.com$/)
})

test('moved paths redirect once, 301, host-scoped, to the final URL', () => {
  const wanted = {
    '/connected-home': 'https://azsmarttouch.com/connected-home',
    '/commercial-audio': 'https://azsmarttouch.com/commercial-audio',
    '/home-quote': 'https://azsmarttouch.com/home-quote',
    '/home-quote/:path*': 'https://azsmarttouch.com/home-quote/:path*',
    '/residential-audio': 'https://azsmarttouch.com/connected-home',
  }
  for (const [source, destination] of Object.entries(wanted)) {
    const r = cfg.redirects.find((x) => x.source === source)
    assert.ok(r, source)
    assert.equal(r.destination, destination)
    assert.equal(r.statusCode, 301)
    assert.match(hostOf(r), /azaudios/)
  }
})

test('per-site folders are never indexable by direct URL', () => {
  for (const prefix of ['/smart/:path*', '/azaudios/:path*'])
    assert.ok(cfg.headers.some((h) => h.source === prefix && h.headers.some((x) => x.key === 'X-Robots-Tag' && /noindex/.test(x.value))), prefix)
})
