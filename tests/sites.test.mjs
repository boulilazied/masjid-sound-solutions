import test from 'node:test'
import assert from 'node:assert/strict'
import { SITES, siteForHost, siteServingRoute } from '../shared/sites.js'

test('hostnames map to sites, unknown hosts default to azaudios', () => {
  assert.equal(siteForHost('azsmarttouch.com').id, 'smart')
  assert.equal(siteForHost('www.azsmarttouch.com').id, 'smart')
  assert.equal(siteForHost('azaudios.com').id, 'azaudios')
  assert.equal(siteForHost('my-preview.vercel.app').id, 'azaudios')
  assert.equal(siteForHost('localhost').id, 'azaudios')
})

test('the dev override only accepts known site ids', () => {
  assert.equal(siteForHost('localhost', 'smart').id, 'smart')
  assert.equal(siteForHost('localhost', 'nonsense').id, 'azaudios')
})

test('route split matches the spec', () => {
  assert.deepEqual(SITES.smart.routes, ['/', '/connected-home', '/commercial-audio', '/about', '/privacy', '/contact'])
  for (const p of ['/connected-home', '/commercial-audio']) assert.ok(!SITES.azaudios.routes.includes(p))
  for (const p of ['/', '/services', '/masjid-sound-solutions', '/event-rental-services', '/school-systems', '/about', '/privacy', '/contact', '/amja'])
    assert.ok(SITES.azaudios.routes.includes(p), p)
})

test('siteServingRoute keeps local routes local and finds the owner otherwise', () => {
  assert.equal(siteServingRoute('/about', 'smart'), 'smart')
  assert.equal(siteServingRoute('/connected-home', 'azaudios'), 'smart')
  assert.equal(siteServingRoute('/school-systems', 'smart'), 'azaudios')
})

test('smart site has no social links and uses the AZ mark, not the full AZ Audio logo', () => {
  assert.deepEqual(SITES.smart.sameAs, [])
  assert.equal(SITES.smart.logo, null)
  assert.equal(SITES.smart.mark, '/smart-logo-mark.png')
  assert.equal(SITES.smart.legalName, 'AZ Audio Solutions LLC')
  assert.equal(SITES.smart.brandName, 'AZ Smart Touch')
})
