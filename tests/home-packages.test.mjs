import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { HOME_PACKAGE_DETAILS } from '../shared/home-packages.js'
import { HOME_PACKAGES } from '../shared/home-inquiry.js'

test('package data matches the owner-confirmed values', () => {
  assert.deepEqual(
    Object.values(HOME_PACKAGE_DETAILS).map((p) => [p.name, p.price]),
    [['Essential Home Security', '$6,500'], ['Smart Home Plus', '$8,500'], ['Complete Connected Home', '$12,500']],
  )
})

test('names agree with the inquiry helper', () => {
  for (const id of Object.keys(HOME_PACKAGE_DETAILS)) assert.equal(HOME_PACKAGE_DETAILS[id].name, HOME_PACKAGES[id])
})

test('no page hardcodes a package price', () => {
  for (const f of ['src/pages/ConnectedHomePage.jsx', 'src/pages/SmartHomePage.jsx']) {
    const s = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
    assert.ok(!/\$6,500|\$8,500|\$12,500/.test(s), f)
  }
})
