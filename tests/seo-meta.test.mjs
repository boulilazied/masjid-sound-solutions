import test from 'node:test'
import assert from 'node:assert/strict'
import { SITES } from '../shared/sites.js'
import { META, resolveMeta } from '../src/seo-meta.js'

test('every route of every site has metadata', () => {
  for (const site of Object.values(SITES))
    for (const r of site.routes) assert.ok(META[site.id][r], `${site.id} ${r}`)
})

test('canonicals and images use the site origin', () => {
  assert.equal(resolveMeta('/about', 'smart').canonical, 'https://azsmarttouch.com/about')
  assert.equal(resolveMeta('/', 'smart').canonical, 'https://azsmarttouch.com/')
  assert.equal(resolveMeta('/about', 'azaudios').canonical, 'https://azaudios.com/about')
  assert.equal(resolveMeta('/amja', 'azaudios').canonical, 'https://azaudios.com/masjid-sound-solutions')
  assert.equal(resolveMeta('/connected-home', 'smart').image, 'https://azsmarttouch.com/home-offer/share-home.jpg')
})

test('a route that belongs to the other site is a noindex 404', () => {
  const m = resolveMeta('/connected-home', 'azaudios')
  assert.match(m.title, /not found/i)
  assert.equal(m.robots, 'noindex, follow')
  assert.equal(resolveMeta('/masjid-sound-solutions', 'smart').robots, 'noindex, follow')
})

test('the smart tables never mention azaudios.com or Canada', () => {
  const s = JSON.stringify(META.smart)
  assert.ok(!/azaudios\.com/i.test(s))
  assert.ok(!/canada|province/i.test(s))
})

test('the azaudios tables no longer advertise homes or commercial audio', () => {
  const s = JSON.stringify(META.azaudios)
  assert.ok(!/residential|connected home|smart home|commercial/i.test(s.replace(/AZ Smart Touch/g, '')))
})

test('site name follows the site', () => {
  assert.equal(resolveMeta('/', 'smart').siteName, 'AZ Smart Touch')
  assert.equal(resolveMeta('/', 'azaudios').siteName, 'AZ Audio Solutions')
})
