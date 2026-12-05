import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')

test('smart pages carry no hardcoded azaudios brand strings', () => {
  for (const f of ['src/pages/SmartHomePage.jsx', 'src/pages/SmartAboutPage.jsx']) {
    const s = read(f)
    assert.ok(!/AZaudios\.com|Call AZ Audio|AZ Audio Division/.test(s), f)
  }
})

test('ConnectedHomePage and CommercialAudioPage read the brand from the site', () => {
  const home = read('src/pages/ConnectedHomePage.jsx')
  assert.ok(!/AZaudios\.com/.test(home))
  assert.ok(!/Call AZ Audio/.test(home))
  assert.ok(!/state or province/.test(home))
  const comm = read('src/pages/CommercialAudioPage.jsx')
  assert.ok(!/AZ Audio Division/.test(comm))
  assert.ok(!/Schools & Educational Facilities/.test(comm))
})
