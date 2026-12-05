import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { siteFromReq, mailIdentity } from '../shared/site-host.js'

test('host header decides the site; forwarded host wins', () => {
  assert.equal(siteFromReq({ headers: { host: 'azsmarttouch.com' } }).id, 'smart')
  assert.equal(siteFromReq({ headers: { host: 'x.vercel.app', 'x-forwarded-host': 'azsmarttouch.com' } }).id, 'smart')
  assert.equal(siteFromReq({ headers: { host: 'azaudios.com' } }).id, 'azaudios')
  assert.equal(siteFromReq({ headers: {} }).id, 'azaudios')
  assert.equal(siteFromReq({}).id, 'azaudios')
})

test('mail identity', () => {
  assert.deepEqual(mailIdentity({ id: 'smart', brandName: 'AZ Smart Touch' }), { fromName: 'AZ Smart Touch', subjectTag: '[AZ Smart Touch] ' })
  assert.deepEqual(mailIdentity({ id: 'azaudios', brandName: 'AZ Audio Solutions' }), { fromName: 'AZ Audio Solutions', subjectTag: '' })
})

test('the three form APIs use mailIdentity instead of a hardcoded sender name', () => {
  for (const f of ['api/lead.js', 'api/quote.js', 'api/home-quote.js']) {
    const s = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
    assert.ok(!/from: `AZ Audio Solutions </.test(s), `${f} still hardcodes the sender name`)
    assert.ok(/mailIdentity/.test(s), `${f} does not use mailIdentity`)
  }
})
