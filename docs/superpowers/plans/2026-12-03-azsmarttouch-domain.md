# azsmarttouch.com Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve azaudios.com (masjids, schools, events) and a new azsmarttouch.com (homes and businesses) from one codebase and one Vercel project.

**Architecture:** `shared/sites.js` defines the two sites. The build prerenders each site into its own folder (`dist/azaudios/`, `dist/smart/`). Host-scoped `vercel.json` rewrites serve the right folder per domain, and host-scoped 301s move the three home/business paths. The React app learns its site from the hostname (`SiteProvider`); pages, nav, footer, SEO meta and email identity read it.

**Tech Stack:** React 18, React Router 6, Vite 5 (client + SSR build), Node `node:test` for tests (no new dependencies), Vercel rewrites/redirects/headers, nodemailer.

**Spec:** `docs/superpowers/specs/2026-12-03-azsmarttouch-domain-design.md` (read it first; decision numbers below refer to its table).

## Global Constraints

- Repo: `D:\work\masjid_sound_solutions`. Work on branch `smart-solutions-domain`. **Never push or merge without the owner's explicit approval** (a push may deploy to production on Vercel; unverified here).
- Claims policy (`CLAUDE.md`): no invented testimonials, metrics, years, licences, guarantees or partner status. New copy uses only facts already on the live pages or in the spec. Anything not supplied by the owner is left out, not guessed.
- Division names (exact strings): "Commercial Audio Solutions", "Home Security & Smart Living".
- Packages (decision 10, from `ConnectedHomePage.jsx:23-63`): Essential Home Security $6,500, Smart Home Plus $8,500, Complete Connected Home $12,500. Prices live in one shared file.
- New site: brand "AZ Smart Touch"; text wordmark, no logo image; footer "by AZ Audio Solutions"; legal entity "AZ Audio Solutions LLC" (verified in project memory, PA domestic LLC); service area **USA only** (no Canada, no "province"); no social links (`sameAs` empty); same phone numbers and contact@azaudios.com.
- Email: same inbox, same address; display name "AZ Smart Touch" for leads from the new site, "AZ Audio Solutions" otherwise (decision 9).
- Redirects from azaudios.com to azsmarttouch.com: `/connected-home`, `/commercial-audio`, `/home-quote` (and `/home-quote/:path*`), `/residential-audio` (to `/connected-home`). Status 301, one hop, query strings kept, host-scoped.
- Commit messages are English and end with the trailer `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Test command: `npm test` (`node --test tests/`), added in Task 1. Build: `npm run build`.

## File Structure

| File | Responsibility |
|---|---|
| `shared/sites.js` (new) | Site definitions, `siteForHost`, `siteServingRoute` |
| `shared/home-packages.js` (new) | The three packages: name, short, price, summary |
| `shared/site-host.js` (new) | `siteFromReq(req)` and `mailIdentity(site)` for the APIs |
| `src/seo-meta.js` (new) | Pure per-site META tables and `resolveMeta(pathname, siteId)` (testable in Node) |
| `src/site-context.jsx` (new) | `SiteProvider`, `useSite` |
| `src/components/SiteLink.jsx` (new) | `<Link>` for local routes, `<a>` to the other domain otherwise |
| `src/components/SameCompanyNote.jsx` (new) | One-line "same company" notice for forms |
| `src/pages/SmartHomePage.jsx`, `SmartAboutPage.jsx` (new) | New site's `/` and `/about` |
| `scripts/prerender.mjs` (rewrite) | Per-site prerender, robots, sitemap, JSON-LD |
| `scripts/verify-sites.mjs` (new) | Post-build assertions on `dist/` |
| `scripts/check-live.mjs` (new) | Post-deploy assertions against the real domains |
| `tests/*.test.mjs` (new) | Unit tests |
| Modified | `src/App.jsx`, `src/main.jsx`, `src/entry-server.jsx`, `src/components/Seo.jsx`, `src/components/Layout.jsx`, `src/components/QuoteForm.jsx`, `src/components/HomeQuoteBuilder.jsx`, `src/pages/{HomePage,ServicesPage,AboutPage,ContactPage,PrivacyPage,ConnectedHomePage,CommercialAudioPage}.jsx`, `index.html`, `vercel.json`, `package.json`, `api/{lead,quote,home-quote}.js`; delete `public/robots.txt`, `public/sitemap.xml` |

---

### Task 1: Site definitions and host resolver

**Files:**
- Create: `shared/sites.js`, `tests/sites.test.mjs`
- Modify: `package.json` (scripts)

**Interfaces:**
- Produces: `SITES` (`{ azaudios, smart }`, each `{ id, origin, brandName, legalName, routes, logo, ogImage, sameAs }`), `siteForHost(host, override?) -> site`, `siteServingRoute(path, preferId) -> siteId`, `AZ_ORIGIN`, `SMART_ORIGIN`.

- [ ] **Step 1: Write the failing test** — `tests/sites.test.mjs`

```js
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

test('smart site has no social links and no logo image yet', () => {
  assert.deepEqual(SITES.smart.sameAs, [])
  assert.equal(SITES.smart.logo, null)
  assert.equal(SITES.smart.legalName, 'AZ Audio Solutions LLC')
})
```

- [ ] **Step 2: Run to verify it fails** — `node --test tests/sites.test.mjs` → FAIL (`Cannot find module '../shared/sites.js'`).

- [ ] **Step 3: Implement** — `shared/sites.js`

```js
export const AZ_ORIGIN = 'https://azaudios.com'
export const SMART_ORIGIN = 'https://azsmarttouch.com'

export const SITES = {
  azaudios: {
    id: 'azaudios',
    origin: AZ_ORIGIN,
    brandName: 'AZ Audio Solutions',
    legalName: 'AZ Audio Solutions LLC',
    routes: ['/', '/services', '/masjid-sound-solutions', '/event-rental-services', '/school-systems', '/about', '/privacy', '/contact', '/amja'],
    logo: '/logo-az-header.webp',
    ogImage: '/logo-az.png',
    sameAs: ['https://www.instagram.com/azaudiosolutions', 'https://www.facebook.com/azaudiosolutions'],
  },
  smart: {
    id: 'smart',
    origin: SMART_ORIGIN,
    brandName: 'AZ Smart Touch',
    legalName: 'AZ Audio Solutions LLC',
    routes: ['/', '/connected-home', '/commercial-audio', '/about', '/privacy', '/contact'],
    logo: null, // text wordmark until the owner supplies a logo
    ogImage: '/smart-home/hero-home.jpg',
    sameAs: [], // filled when AZ Smart Touch profiles exist (decision 13)
  },
}

export function siteForHost(host, override) {
  if (override && SITES[override]) return SITES[override]
  return /(^|\.)azsmarttouch\.com$/i.test(String(host || '')) ? SITES.smart : SITES.azaudios
}

export function siteServingRoute(path, preferId) {
  if (SITES[preferId].routes.includes(path)) return preferId
  return Object.values(SITES).find((s) => s.routes.includes(path))?.id ?? preferId
}
```

- [ ] **Step 4: Add the test script** — in `package.json` `scripts`, add `"test": "node --test tests/"`. Run `npm test` → PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git checkout -b smart-solutions-domain
git add shared/sites.js tests/sites.test.mjs package.json
git commit -m "feat: add site definitions and host resolver for azsmarttouch.com"
```

---

### Task 2: Per-site SEO metadata (pure module)

**Files:**
- Create: `src/seo-meta.js`, `tests/seo-meta.test.mjs`
- Modify: `src/components/Seo.jsx` (re-export from `seo-meta.js`, make the effect site-aware in Task 3)

**Interfaces:**
- Consumes: `SITES` from Task 1.
- Produces: `META` (`{ azaudios: {...}, smart: {...} }`), `resolveMeta(pathname, siteId = 'azaudios') -> { title, description, canonical, robots, image, siteName }`.

- [ ] **Step 1: Write the failing test** — `tests/seo-meta.test.mjs`

```js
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

test('site name follows the site', () => {
  assert.equal(resolveMeta('/', 'smart').siteName, 'AZ Smart Touch')
  assert.equal(resolveMeta('/', 'azaudios').siteName, 'AZ Audio Solutions')
})
```

- [ ] **Step 2: Run to verify it fails** — `node --test tests/seo-meta.test.mjs` → FAIL (module missing).

- [ ] **Step 3: Implement** — create `src/seo-meta.js`. Move the existing `META` object out of `src/components/Seo.jsx` into `META.azaudios` **unchanged except**: (a) `canonical: \`${SITE}/masjid-sound-solutions\`` on `/amja` becomes `canonical: '/masjid-sound-solutions'`; (b) `image: \`${SITE}/home-offer/share-home.jpg\`` is removed from azaudios (that route no longer exists there); (c) remove the `/connected-home` and `/commercial-audio` entries from azaudios; (d) the `/services` and `/` descriptions keep their text. Then add `META.smart` and the resolver:

```js
import { SITES } from '../shared/sites.js'

const NOT_FOUND = {
  azaudios: {
    title: 'Page Not Found — AZ Audio Solutions',
    description: 'This page does not exist. Browse AZ Audio Solutions for masjid, school, event and audio system design and installation.',
  },
  smart: {
    title: 'Page Not Found — AZ Smart Touch',
    description: 'This page does not exist. Browse AZ Smart Touch for home security, smart living and commercial audio.',
  },
}

export const META = {
  azaudios: {
    /* the moved entries: '/', '/services', '/masjid-sound-solutions', '/event-rental-services',
       '/school-systems', '/about', '/privacy', '/contact', '/amja' — text copied verbatim from
       the current Seo.jsx, with the two changes (a) and (b) above */
  },
  smart: {
    '/': {
      title: 'AZ Smart Touch | Home Security, Smart Living & Commercial Audio',
      description: 'AZ Smart Touch, from AZ Audio Solutions: professionally installed home security and smart living packages from $6,500, and commercial audio for offices, retail spaces and community centers. Free consultation and itemized proposals across the USA.',
    },
    '/connected-home': {
      title: 'Home Security & Smart Living — AZ Smart Touch',
      description: 'Home Security & Smart Living by AZ Smart Touch: professionally installed cameras, alarm sensors, smart locks, video doorbells, lighting, climate and garage control, with optional whole-home audio. Essential, Plus and Complete packages from $6,500.',
      image: '/home-offer/share-home.jpg',
    },
    '/commercial-audio': {
      title: 'Commercial Audio Solutions — AZ Smart Touch',
      description: 'Commercial Audio Solutions by AZ Smart Touch: professional sound for offices, retail spaces and community centers, including paging and conferencing.',
    },
    '/about': {
      title: 'About AZ Smart Touch',
      description: 'AZ Smart Touch is the home and business division of AZ Audio Solutions LLC, based in Pittsburgh, PA, installing home security, smart living and commercial audio systems in the USA.',
    },
    '/privacy': {
      title: 'Privacy Notice — AZ Smart Touch',
      description: 'How AZ Smart Touch, operated by AZ Audio Solutions LLC, handles website inquiries and how to contact us about your information.',
    },
    '/contact': {
      title: 'Contact AZ Smart Touch',
      description: 'Contact AZ Smart Touch for a free consultation on home security, smart living and commercial audio in the USA.',
    },
  },
}

const abs = (origin, v) => (v && v.startsWith('/') ? `${origin}${v}` : v)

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
```
(The `/* ... */` comment above marks where the verbatim move goes: copy the real text, leave no comment placeholder in the final file. The smart `/about` text uses only facts already stated: division of AZ Audio Solutions LLC, Pittsburgh, USA.)

- [ ] **Step 4: Run tests** — `npm test` → PASS. Confirm no residue: `grep -n "SITE\b" src/seo-meta.js` returns nothing.

- [ ] **Step 5: Commit** — `git add src/seo-meta.js tests/seo-meta.test.mjs && git commit -m "feat: per-site SEO metadata module"`

---

### Task 3: Site context, SiteLink, and app wiring

**Files:**
- Create: `src/site-context.jsx`, `src/components/SiteLink.jsx`
- Modify: `src/components/Seo.jsx`, `src/main.jsx`, `src/entry-server.jsx`, `src/App.jsx`

**Interfaces:**
- Consumes: `SITES`, `siteForHost`, `siteServingRoute`, `resolveMeta`.
- Produces: `<SiteProvider site>`, `useSite() -> site`, `<SiteLink to ...props>`, `render(url, siteId)` from `entry-server.jsx`.

- [ ] **Step 1: `src/site-context.jsx`**

```jsx
import { createContext, useContext } from 'react'
import { SITES } from '../shared/sites.js'

const SiteContext = createContext(SITES.azaudios)
export function SiteProvider({ site, children }) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>
}
export const useSite = () => useContext(SiteContext)
```

- [ ] **Step 2: `src/components/SiteLink.jsx`**

```jsx
import { Link } from 'react-router-dom'
import { SITES, siteServingRoute } from '../../shared/sites.js'
import { useSite } from '../site-context'

// Local route -> client-side <Link>. Route owned by the other site -> plain <a> to that domain.
export default function SiteLink({ to, children, ...rest }) {
  const site = useSite()
  const owner = siteServingRoute(String(to).split(/[?#]/)[0], site.id)
  if (owner === site.id) return <Link to={to} {...rest}>{children}</Link>
  return <a href={`${SITES[owner].origin}${to}`} {...rest}>{children}</a>
}
```

- [ ] **Step 3: `Seo.jsx`** — delete `SITE`, `OG_IMAGE`, `META`, `NOT_FOUND` and `resolveMeta`; add `export { META, resolveMeta } from '../seo-meta.js'` and `import { resolveMeta } from '../seo-meta.js'`, `import { useSite } from '../site-context'`. In `RouteSeo`: `const site = useSite()`, call `resolveMeta(pathname, site.id)`, set `og:site_name` to `meta.siteName`, and add `site.id` to the effect dependency array.

- [ ] **Step 4: `src/main.jsx`**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { SiteProvider } from './site-context'
import { siteForHost } from '../shared/sites.js'
import './styles.css'
import './home-offer-fixes.css'

const override = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('site') : null
const site = siteForHost(window.location.hostname, override)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteProvider site={site}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </SiteProvider>
  </React.StrictMode>
)
```

- [ ] **Step 5: `src/entry-server.jsx`**

```jsx
import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App'
import { SiteProvider } from './site-context'
import { SITES } from '../shared/sites.js'

export { META, resolveMeta } from './seo-meta.js'
export { SITES }

export function render(url, siteId = 'azaudios') {
  return renderToString(
    <React.StrictMode>
      <SiteProvider site={SITES[siteId]}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </SiteProvider>
    </React.StrictMode>
  )
}
```

- [ ] **Step 6: `src/App.jsx`** — add imports `useSite`, `SmartHomePage`, `SmartAboutPage` (created in Task 8; until then create two stub files `export default function SmartHomePage() { return null }` so the build passes, and replace them in Task 8). Replace the `<Routes>` block with:

```jsx
export default function App() {
  const site = useSite()
  const smart = site.id === 'smart'
  const on = (p) => site.routes.includes(p)
  return (
    <Layout>
      <Routes>
        <Route path='/' element={smart ? <SmartHomePage /> : <HomePage />} />
        {on('/services') && <Route path='/services' element={<ServicesPage />} />}
        {on('/masjid-sound-solutions') && <Route path='/masjid-sound-solutions' element={<MasjidSoundSolutionsPage />} />}
        {on('/commercial-audio') && <Route path='/commercial-audio' element={<CommercialAudioPage />} />}
        {on('/event-rental-services') && <Route path='/event-rental-services' element={<EventRentalServicesPage />} />}
        {on('/connected-home') && <Route path='/connected-home' element={<ConnectedHomePage />} />}
        {on('/school-systems') && <Route path='/school-systems' element={<SchoolSystemsPage />} />}
        <Route path='/about' element={smart ? <SmartAboutPage /> : <AboutPage />} />
        <Route path='/privacy' element={<PrivacyPage />} />
        <Route path='/contact' element={<ContactPage />} />
        {on('/amja') && <Route path='/amja' element={<AmjaPage />} />}
        <Route path='*' element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
```
Remove the `/residential-audio` `<Navigate>` route and the now-unused `Navigate` import (the redirect lives in `vercel.json`, Task 5).

- [ ] **Step 7: Verify** — `npm run build` is not yet expected to pass the prerender step (Task 5). Run `npx vite build` → success. Run `npm run dev:client`, open `http://localhost:5173/?site=smart` and `http://localhost:5173/`; the smart view shows no masjid routes (a masjid URL shows "Page not found").

- [ ] **Step 8: Commit** — `git add -A src && git commit -m "feat: make the app site-aware (context, SiteLink, per-site routes)"`

---

### Task 4: Layout, brand strings, and cross-links

**Files:**
- Modify: `src/components/Layout.jsx`, `src/pages/HomePage.jsx`, `src/pages/ServicesPage.jsx`, `src/pages/AboutPage.jsx`, `src/pages/ContactPage.jsx`, `src/pages/PrivacyPage.jsx`
- Create: `src/components/SameCompanyNote.jsx`, `tests/brand-strings.test.mjs`

**Interfaces:**
- Consumes: `useSite`, `SiteLink`.
- Produces: `<SameCompanyNote />` (used in Task 7).

- [ ] **Step 1: Write the failing guard test** — `tests/brand-strings.test.mjs`

```js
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
  assert.ok(!/href='https:\/\/azaudios\.com'/.test(home))
  assert.ok(!/Call AZ Audio/.test(home))
  assert.ok(!/state or province/.test(home))
  const comm = read('src/pages/CommercialAudioPage.jsx')
  assert.ok(!/AZ Audio Division/.test(comm))
  assert.ok(!/Schools & Educational Facilities/.test(comm))
})
```

- [ ] **Step 2: Run** — `node --test tests/brand-strings.test.mjs` → FAIL on the ConnectedHome and Commercial assertions (SmartHome files do not exist yet: the first test is allowed to throw ENOENT until Task 8; if so, add the two stub files from Task 3 first).

- [ ] **Step 3: `SameCompanyNote.jsx`**

```jsx
import { useSite } from '../site-context'

// Shown above forms on the new site so a customer sees both names explained before sending details.
export default function SameCompanyNote() {
  const site = useSite()
  if (site.id !== 'smart') return null
  return (
    <p className='same-company-note' style={{ fontSize: '0.9rem', color: 'var(--muted)', margin: '0 0 1rem' }}>
      {site.brandName} is the home and business division of {site.legalName}. Replies come from contact@azaudios.com.
    </p>
  )
}
```

- [ ] **Step 4: `Layout.jsx`** — import `useSite`, `SiteLink`. Replace the module-level `serviceLinks` with a per-site list picked inside the component:

```jsx
const NAV = {
  azaudios: [
    { to: '/masjid-sound-solutions', label: 'Masjid Sound Solutions' },
    { to: '/event-rental-services',  label: 'Event Rental Services' },
    { to: '/school-systems',         label: 'School Communication Systems' },
    { to: '/commercial-audio',       label: 'Commercial Audio Solutions' },
    { to: '/connected-home',         label: 'Home Security & Smart Living' },
  ],
  smart: [
    { to: '/connected-home',   label: 'Home Security & Smart Living' },
    { to: '/commercial-audio', label: 'Commercial Audio Solutions' },
  ],
}
```
Inside `Layout`: `const site = useSite(); const serviceLinks = NAV[site.id]`. Render every `serviceLinks` link and the footer list with `<SiteLink>` instead of `<Link>/<NavLink>` (for `NavLink` active styling on local links, keep `NavLink` when `siteServingRoute(to, site.id) === site.id`, otherwise `<a>` via `SiteLink`). In the header, show the logo image only when `site.logo` is set; otherwise render the wordmark `<span className='brand-wordmark'>{site.brandName}</span>` (add `.brand-wordmark { font-weight: 800; letter-spacing: -0.02em; font-size: 1.25rem; }` to `src/styles.css`). In the footer: render the two social links only when `site.sameAs.length > 0`; the paragraph and the contact line `Pittsburgh, PA — USA & Canada` become `smart ? 'Pittsburgh, PA — USA' : 'Pittsburgh, PA — USA & Canada'`; the footer copy for smart is `Home security, smart living and commercial audio, installed professionally.` plus `<a href='https://azaudios.com'>Masjids, schools and event rentals → AZ Audio Solutions</a>`, and the line `by {site.legalName}`. For azaudios, add a visible nav item `Homes & businesses → AZ Smart Touch` linking to `https://azsmarttouch.com`.

- [ ] **Step 5: Other pages** — run `grep -n "/connected-home\|/commercial-audio" src/pages/HomePage.jsx src/pages/ServicesPage.jsx src/pages/AboutPage.jsx` and in each hit replace `<Link to=…>` with `<SiteLink to=…>` (same props), keeping `path:` data fields as they are and rendering them through `SiteLink`. In `ContactPage.jsx:49` replace the hardcoded sentence with `site.id === 'smart' ? 'Based in Pittsburgh, PA — serving projects across the USA.' : <existing sentence>`. In `PrivacyPage.jsx` replace each `AZ Audio Solutions` that names the controller with `{site.brandName}` and add one sentence (for smart only): `{site.brandName} is operated by {site.legalName}. Form submissions go to the {site.legalName} inbox.` Leave `contact@azaudios.com` as is.

- [ ] **Step 6: Run tests and build the client** — `npm test` (brand-strings may still fail on `ConnectedHomePage`/`CommercialAudioPage` until Task 7; that is expected) and `npx vite build` → success.

- [ ] **Step 7: Commit** — `git add -A src tests && git commit -m "feat: site-aware layout, nav, footer and cross-links"`

---

### Task 5: Per-site prerender, robots, sitemap, JSON-LD, vercel.json

**Files:**
- Rewrite: `scripts/prerender.mjs`
- Modify: `index.html`, `vercel.json`, `package.json`
- Delete: `public/robots.txt`, `public/sitemap.xml`
- Create: `tests/vercel-config.test.mjs`

**Interfaces:**
- Consumes: `render(url, siteId)`, `resolveMeta(path, siteId)`, `SITES` from the SSR bundle.
- Produces: `dist/<siteId>/<route>.html` (`/` → `index.html`), `dist/<siteId>/spa.html`, `dist/<siteId>/robots.txt`, `dist/<siteId>/sitemap.xml`; no `dist/index.html`, `dist/robots.txt` or `dist/sitemap.xml` at the root.

- [ ] **Step 1: Write the failing config test** — `tests/vercel-config.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { SITES } from '../shared/sites.js'

const cfg = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
const file = (r) => (r === '/' ? 'index.html' : `${r.slice(1)}.html`)
const hostRe = (r) => r.has?.find((h) => h.type === 'host')?.value
const smartRewrites = cfg.rewrites.filter((r) => /azsmarttouch/.test(hostRe(r) || ''))
const defaultRewrites = cfg.rewrites.filter((r) => !r.has)

test('every route of each site has a rewrite to its own folder', () => {
  for (const [id, rewrites] of [['smart', smartRewrites], ['azaudios', defaultRewrites]])
    for (const route of SITES[id].routes)
      assert.ok(rewrites.some((r) => r.source === route && r.destination === `/${id}/${file(route)}`), `${id} ${route}`)
})

test('each site serves its own robots.txt and sitemap.xml', () => {
  for (const [id, rewrites] of [['smart', smartRewrites], ['azaudios', defaultRewrites]])
    for (const f of ['robots.txt', 'sitemap.xml'])
      assert.ok(rewrites.some((r) => r.source === `/${f}` && r.destination === `/${id}/${f}`), `${id} ${f}`)
})

test('catch-all rewrites come last within their group and are per site', () => {
  const last = (arr) => arr[arr.length - 1]
  assert.equal(last(smartRewrites).destination, '/smart/spa.html')
  assert.equal(last(defaultRewrites).destination, '/azaudios/spa.html')
  assert.ok(cfg.rewrites.indexOf(last(smartRewrites)) < cfg.rewrites.indexOf(defaultRewrites[0]))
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
    assert.match(hostRe(r), /azaudios/)
  }
})

test('per-site folders are never indexable by direct URL', () => {
  for (const prefix of ['/smart/:path*', '/azaudios/:path*'])
    assert.ok(cfg.headers.some((h) => h.source === prefix && h.headers.some((x) => x.key === 'X-Robots-Tag' && /noindex/.test(x.value))), prefix)
})
```

- [ ] **Step 2: Run** — `node --test tests/vercel-config.test.mjs` → FAIL.

- [ ] **Step 3: Rewrite `vercel.json`** (keep `buildCommand` and the `functions` block as they are). Generate the file once with this throwaway script and review the output; commit the result, not the script:

```js
// run: node -e "<paste>" > vercel.json   (from the repo root, after saving the old functions block)
const AZ = { type: 'host', value: '(www\\.)?azaudios\\.com' }
const SM = { type: 'host', value: '(www\\.)?azsmarttouch\\.com' }
const sites = {
  smart: ['/', '/connected-home', '/commercial-audio', '/about', '/privacy', '/contact'],
  azaudios: ['/', '/services', '/masjid-sound-solutions', '/event-rental-services', '/school-systems', '/about', '/privacy', '/contact', '/amja'],
}
const file = (r) => (r === '/' ? 'index.html' : `${r.slice(1)}.html`)
const group = (id, has) => [
  ...sites[id].map((r) => ({ source: r, ...(has && { has: [has] }), destination: `/${id}/${file(r)}` })),
  { source: '/robots.txt', ...(has && { has: [has] }), destination: `/${id}/robots.txt` },
  { source: '/sitemap.xml', ...(has && { has: [has] }), destination: `/${id}/sitemap.xml` },
  { source: '/((?!api/).*)', ...(has && { has: [has] }), destination: `/${id}/spa.html` },
]
const to = (p) => `https://azsmarttouch.com${p}`
const redirect = (source, destination) => ({ source, has: [AZ], destination, statusCode: 301 })
console.log(JSON.stringify({
  buildCommand: 'npm run build',
  functions: { 'api/lead.js': { includeFiles: 'public/guides/**' } },
  redirects: [
    redirect('/connected-home', to('/connected-home')),
    redirect('/commercial-audio', to('/commercial-audio')),
    redirect('/home-quote', to('/home-quote')),
    redirect('/home-quote/:path*', to('/home-quote/:path*')),
    redirect('/residential-audio', to('/connected-home')),
  ],
  headers: ['/smart/:path*', '/azaudios/:path*'].map((source) => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] })),
  rewrites: [...group('smart', SM), ...group('azaudios', null)],
}, null, 2))
```
Smart rules sit first and are host-scoped; azaudios rules have no `has`, so they also serve preview URLs and any unknown host.

- [ ] **Step 4: Remove the shared robots and sitemap** — `git rm public/robots.txt public/sitemap.xml` (the prerender now writes one per site into `dist/<id>/`; a root file would win over host rewrites).

- [ ] **Step 5: `index.html`** — delete the `<meta name="keywords" …>` tag (ignored by search engines, and it names azaudios.com). Leave the rest as the azaudios template. Open the rest of the JSON-LD (`sed -n 60,140p index.html`): for the Service entries of the two moved divisions (`/connected-home`, `/commercial-audio`) change their `url` to the `https://azsmarttouch.com/...` equivalent. (Prerender replaces the whole block for the smart site in Step 6, so only the azaudios copy needs this edit.)

- [ ] **Step 6: Rewrite `scripts/prerender.mjs`**

```js
// Writes one static HTML file per route per site, after `vite build` (client) and
// `vite build --ssr src/entry-server.jsx --outDir dist-ssr` (server bundle):
//   dist/<siteId>/index.html, dist/<siteId>/<route>.html, dist/<siteId>/spa.html,
//   dist/<siteId>/robots.txt, dist/<siteId>/sitemap.xml
// The shared client shell dist/index.html is removed afterwards so that "/" has no file at the
// root and the host-scoped rewrites in vercel.json decide which site answers.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const dist = path.join(root, 'dist')
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const { render, resolveMeta, SITES } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href)

const attr = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function setTag(html, pattern, value, label, route) {
  if (!pattern.test(html)) throw new Error(`prerender: ${label} not found in index.html (route ${route})`)
  return html.replace(pattern, (_, open, close) => `${open}${value}${close}`)
}

function jsonLd(site) {
  if (site.id === 'azaudios') return null // keep the azaudios graph from index.html
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${site.origin}/#organization`, name: site.brandName,
        url: site.origin, parentOrganization: { '@type': 'Organization', name: site.legalName },
        telephone: '+1-724-321-1106', email: 'contact@azaudios.com', areaServed: 'United States',
        ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
      },
      { '@type': 'WebSite', '@id': `${site.origin}/#website`, name: site.brandName, url: site.origin, publisher: { '@id': `${site.origin}/#organization` } },
    ],
  }, null, 2)
}

function pageHtml(site, route) {
  const m = resolveMeta(route, site.id)
  let html = template
  html = setTag(html, /(<title>)[\s\S]*?(<\/title>)/, attr(m.title), 'title', route)
  html = setTag(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, attr(m.description), 'description', route)
  html = setTag(html, /(<meta name="robots" content=")[^"]*(")/, attr(m.robots), 'robots', route)
  html = setTag(html, /(<meta name="author" content=")[^"]*(")/, attr(site.brandName), 'author', route)
  html = setTag(html, /(<link rel="canonical" href=")[^"]*(")/, attr(m.canonical), 'canonical', route)
  html = setTag(html, /(<meta property="og:site_name"\s+content=")[^"]*(")/, attr(m.siteName), 'og:site_name', route)
  for (const [key, value] of [['og:url', m.canonical], ['og:title', m.title], ['og:description', m.description], ['og:image', m.image]])
    html = setTag(html, new RegExp(`(<meta property="${key}"\\s+content=")[^"]*(")`), attr(value), key, route)
  for (const [key, value] of [['twitter:title', m.title], ['twitter:description', m.description], ['twitter:image', m.image]])
    html = setTag(html, new RegExp(`(<meta name="${key}"\\s+content=")[^"]*(")`), attr(value), key, route)
  const ld = jsonLd(site)
  if (ld) html = setTag(html, /(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, `\n${ld}\n`, 'json-ld', route)
  return setTag(html, /(<div id="root">)(<\/div>)/, render(route, site.id), 'root div', route)
}

for (const site of Object.values(SITES)) {
  const dir = path.join(dist, site.id)
  fs.mkdirSync(dir, { recursive: true })
  // Unknown paths fall through to this shell; the client renders NotFound and sets noindex.
  fs.writeFileSync(path.join(dir, 'spa.html'), template)
  for (const route of site.routes) {
    const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
    fs.writeFileSync(path.join(dir, file), pageHtml(site, route))
    console.log(`prerendered ${site.id} ${route} -> dist/${site.id}/${file}`)
  }
  fs.writeFileSync(path.join(dir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`)
  const urls = site.routes
    .filter((r) => r !== '/amja')
    .map((r) => `  <url><loc>${site.origin}${r === '/' ? '/' : r}</loc></url>`)
    .join('\n')
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
}

fs.rmSync(path.join(dist, 'index.html'))
```
The `og:site_name` and `author` tags exist in `index.html` (lines 17, 21), so `setTag` finds them. The old sitemap carried `<priority>` values; dropping them is intentional (Google ignores priority).

- [ ] **Step 7: Run** — `npm test` → vercel-config tests PASS. `npm run build` → logs 9 azaudios and 6 smart routes, no error. Confirm `dist/index.html` does not exist: `ls dist/index.html` → no such file.

- [ ] **Step 8: Commit** — `git add -A && git commit -m "feat: per-site prerender, robots, sitemap, JSON-LD and host-scoped vercel config"`

---

### Task 6: Email identity and the `site` field

**Files:**
- Create: `shared/site-host.js`, `tests/site-host.test.mjs`
- Modify: `api/lead.js`, `api/quote.js`, `api/home-quote.js`

**Interfaces:**
- Consumes: `SITES`, `siteForHost`.
- Produces: `siteFromReq(req) -> site` (prefers `x-forwarded-host`, then `host`), `mailIdentity(site) -> { fromName, subjectTag }`.

- [ ] **Step 1: Write the failing tests** — `tests/site-host.test.mjs`

```js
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
```

- [ ] **Step 2: Run** — `node --test tests/site-host.test.mjs` → FAIL.

- [ ] **Step 3: `shared/site-host.js`**

```js
import { siteForHost } from './sites.js'

export function siteFromReq(req) {
  const h = req?.headers || {}
  const host = String(h['x-forwarded-host'] || h.host || '').split(',')[0].trim().split(':')[0]
  return siteForHost(host)
}

export function mailIdentity(site) {
  return {
    fromName: site.brandName,
    subjectTag: site.id === 'smart' ? `[${site.brandName}] ` : '',
  }
}
```

- [ ] **Step 4: `api/quote.js`** — add `import { siteFromReq, mailIdentity } from '../shared/site-host.js'`. After `const emailTo = …` add `const site = siteFromReq(req); const identity = mailIdentity(site)`. Change `from:` to ``from: `${identity.fromName} <${emailUser}>` ``, `subject:` to ``subject: `${identity.subjectTag}New Quote Request — …` `` (keep the rest of the template), and add the line `` `Site: ${site.brandName} (${site.origin})` `` as the second element of the `text` array (after `'New Quote Request'`).

- [ ] **Step 5: `api/lead.js`** — same import. After `const origin = …` (line 269) add `const site = siteFromReq(req); const identity = mailIdentity(site)`. Change both `from: \`AZ Audio Solutions <${emailUser}>\`` (lines 293 and 319) to ``from: `${identity.fromName} <${emailUser}>` `` and prefix the notify `subject` with `${identity.subjectTag}`. (This endpoint serves the masjid guide and is only linked on azaudios.com; the change keeps all three consistent.)

- [ ] **Step 6: `api/home-quote.js`** — same import. In `handler`, after `if (!env.EMAIL_USER …)` add `const site = siteFromReq(req); const identity = mailIdentity(site)`. Change `from:` (line 45) to ``from: `${identity.fromName} <${env.EMAIL_USER}>` `` and `subject:` to ``` `${identity.subjectTag}Home quote — …` ```; append `` `Site: ${site.brandName}` `` to the `text` array's first line group (after the `Quote:` line). Keep `to: 'contact@azaudios.com'` unchanged.

- [ ] **Step 7: Run** — `npm test` → PASS; `node scripts/test-home-quote.mjs` (existing script) → still passes; if its fake `req` has no `headers`, `siteFromReq` already tolerates that (tested).

- [ ] **Step 8: Commit** — `git add -A && git commit -m "feat: send leads with the AZ Smart Touch identity and a site field"`

---

### Task 7: Forms, quote builder and page copy fixes

**Files:**
- Modify: `src/components/QuoteForm.jsx`, `src/components/HomeQuoteBuilder.jsx`, `src/pages/ConnectedHomePage.jsx`, `src/pages/CommercialAudioPage.jsx`, `public/home-quote/index.html`, `public/home-quote/app.js`

**Interfaces:**
- Consumes: `SameCompanyNote`, `SiteLink`, `useSite`.

- [ ] **Step 1: Run the guard test** — `node --test tests/brand-strings.test.mjs` → FAIL on ConnectedHomePage/CommercialAudioPage.

- [ ] **Step 2: `QuoteForm.jsx`** — import `SameCompanyNote`; render `<SameCompanyNote />` as the first child of `<form className='quote-form' …>` (line 76). Where the success message is rendered, add `<SameCompanyNote />` directly under it.

- [ ] **Step 3: `HomeQuoteBuilder.jsx`** — import `SameCompanyNote`; render it directly above the `<iframe …>` (line 22).

- [ ] **Step 4: `ConnectedHomePage.jsx`** — add `import { useSite } from '../site-context'` and `const site = useSite()` in the component. Then:
  - line 209: replace the `AZaudios.com` link with `<a className='sh-price-contact' href='https://azaudios.com'><Globe size={15} strokeWidth={2} />Our audio company</a>`.
  - line 210: keep the email link (same inbox).
  - line 409 FAQ: replace `Share your city and state or province` with `Share your city and state`.
  - line 433: `Call AZ Audio` becomes `{`Call ${site.brandName}`}`.
  - line 364: `Audio is where AZ Audio started.` stays only on the azaudios site; the page is smart-only now, so reword to `Audio is where AZ Audio Solutions started.` (same fact, names the parent company).
  - Replace the literal prices and names in `TIERS` with values imported from `shared/home-packages.js` (Task 8 creates it): `name: HOME_PACKAGES.essential.name`, `short: …short`, `price: …price`, `summary: …summary` for the three tiers.
  Run `grep -n "AZ Audio\|azaudios" src/pages/ConnectedHomePage.jsx` and decide each remaining hit against the spec's section 5a (keep only deliberate ones: the email link and the parent-company mention).

- [ ] **Step 5: `CommercialAudioPage.jsx`** — delete the `Schools & Educational Facilities` object from `services` (lines 14-17); change `eyebrow='AZ Audio Division'` to `eyebrow='AZ Smart Touch'`; change `text='Professional audio systems for offices, schools, retail spaces, and community centers — reliable, easy to operate, and built to last.'` to `text='Professional audio systems for offices, retail spaces, and community centers — reliable, easy to operate, and built to last.'`. After the closing `ExperienceClosing` block, add a section with links (using `SiteLink`, so they point to azaudios.com):

```jsx
<section className='section'>
  <div className='container'>
    <p style={{ color: 'var(--muted)' }}>
      Also from AZ Audio Solutions:{' '}
      <SiteLink to='/school-systems'>School systems</SiteLink> ·{' '}
      <SiteLink to='/masjid-sound-solutions'>Masjid sound</SiteLink> ·{' '}
      <SiteLink to='/event-rental-services'>Event rental</SiteLink> ·{' '}
      <SiteLink to='/services'>All services</SiteLink>
    </p>
  </div>
</section>
```
(import `SiteLink` from `../components/SiteLink`).

- [ ] **Step 6: Static quote builder** — in `public/home-quote/index.html` and `app.js` run `grep -n "AZ Audio\|azaudios" public/home-quote/*` and keep `contact@azaudios.com` (same inbox, decision 6) but change visible titles that say `AZ Audio |` only if the page is meant to read as the smart brand: the iframe is shown only on the new site, so replace the visible title/brand label with `AZ Smart Touch` and leave the `contact@azaudios.com` status text unchanged. Do not change any quote logic.

- [ ] **Step 7: Run** — `npm test` → all PASS (brand-strings now passes once Task 8's files exist; run Task 8 Step 1-3 first if the stub files are still stubs, since the guard only checks the strings listed).

- [ ] **Step 8: Commit** — `git add -A && git commit -m "feat: site-aware forms, quote builder and page copy"`

---

### Task 8: New smart pages and shared package data

**Files:**
- Create: `shared/home-packages.js`, `src/pages/SmartHomePage.jsx`, `src/pages/SmartAboutPage.jsx`, `tests/home-packages.test.mjs`
- Modify: `src/pages/ConnectedHomePage.jsx` (consume the shared data, see Task 7 Step 4)

**Interfaces:**
- Produces: `HOME_PACKAGES` (`{ essential, plus, complete }`, each `{ name, short, price, summary }`).

- [ ] **Step 1: Failing test** — `tests/home-packages.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { HOME_PACKAGES } from '../shared/home-packages.js'

test('package data matches decision 10', () => {
  assert.deepEqual(
    Object.values(HOME_PACKAGES).map((p) => [p.name, p.price]),
    [['Essential Home Security', '$6,500'], ['Smart Home Plus', '$8,500'], ['Complete Connected Home', '$12,500']],
  )
})

test('no page hardcodes a package price', () => {
  for (const f of ['src/pages/ConnectedHomePage.jsx', 'src/pages/SmartHomePage.jsx']) {
    const s = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
    assert.ok(!/\$6,500|\$8,500|\$12,500/.test(s), f)
  }
})
```

- [ ] **Step 2: Run** — FAIL (module missing).

- [ ] **Step 3: `shared/home-packages.js`** (values copied from `ConnectedHomePage.jsx:23-63`)

```js
export const HOME_PACKAGES = {
  essential: { name: 'Essential Home Security', short: 'Essential', price: '$6,500', summary: 'A professionally installed security foundation.' },
  plus: { name: 'Smart Home Plus', short: 'Plus', price: '$8,500', summary: 'Everything in Essential Home Security, plus everyday automation.' },
  complete: { name: 'Complete Connected Home', short: 'Complete', price: '$12,500', summary: 'For larger homes or wider property coverage.' },
}
```

- [ ] **Step 4: `src/pages/SmartHomePage.jsx`** (only facts already on live pages: division names, package names and prices, free consultation, itemized proposals, Pittsburgh, USA, professionally installed)

```jsx
import SiteLink from '../components/SiteLink'
import { HOME_PACKAGES } from '../../shared/home-packages.js'

export default function SmartHomePage() {
  return (
    <>
      <section className='section page-top'>
        <div className='container'>
          <div className='eyebrow'>AZ Smart Touch</div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', letterSpacing: '-0.035em', margin: '0.5rem 0 1rem' }}>
            Home security, smart living and commercial audio.
          </h1>
          <p style={{ color: 'var(--muted)', maxWidth: '40rem' }}>
            Professionally installed systems for homes and businesses across the USA. Free consultation and an itemized proposal.
          </p>
          <SiteLink to='/contact' className='button button-primary'>Request a free consultation</SiteLink>
        </div>
      </section>

      <section className='section'>
        <div className='container'>
          <h2>Home Security &amp; Smart Living</h2>
          <p style={{ color: 'var(--muted)' }}>Cameras, alarm sensors, smart locks, video doorbells, lighting, climate and garage control, with optional whole-home audio.</p>
          <ul>
            {Object.values(HOME_PACKAGES).map((p) => (
              <li key={p.short}><strong>{p.name}</strong> — {p.price}. {p.summary}</li>
            ))}
          </ul>
          <SiteLink to='/connected-home' className='button button-secondary'>See the home packages</SiteLink>
        </div>
      </section>

      <section className='section'>
        <div className='container'>
          <h2>Commercial Audio Solutions</h2>
          <p style={{ color: 'var(--muted)' }}>Professional sound for offices, retail spaces and community centers, including zone paging and conference room audio.</p>
          <SiteLink to='/commercial-audio' className='button button-secondary'>See commercial audio</SiteLink>
        </div>
      </section>

      <section className='section'>
        <div className='container'>
          <p style={{ color: 'var(--muted)' }}>
            Looking for a masjid, school or event audio?{' '}
            <a href='https://azaudios.com'>Visit AZ Audio Solutions</a>.
          </p>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 5: `src/pages/SmartAboutPage.jsx`** (no years, counts, credentials or licences; the owner supplies those later)

```jsx
import { useSite } from '../site-context'
import SiteLink from '../components/SiteLink'

export default function SmartAboutPage() {
  const site = useSite()
  return (
    <section className='section page-top'>
      <div className='container'>
        <div className='eyebrow'>About</div>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', letterSpacing: '-0.035em', margin: '0.5rem 0 1rem' }}>About {site.brandName}</h1>
        <p>{site.brandName} is the home and business division of {site.legalName}, based in Pittsburgh, PA. We install home security, smart living and commercial audio systems in the USA.</p>
        <p>Every project starts with a free consultation and an itemized proposal.</p>
        <p>
          {site.legalName} also builds sound systems for masjids and schools and rents event audio.{' '}
          <a href='https://azaudios.com'>Masjids, schools and event rentals → AZ Audio Solutions</a>
        </p>
        <SiteLink to='/contact' className='button button-primary'>Contact us</SiteLink>
      </div>
    </section>
  )
}
```

- [ ] **Step 6: Run** — `npm test` → all PASS (this also satisfies the Task 4 and Task 7 guard tests).

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat: add AZ Smart Touch home and about pages and shared package data"`

---

### Task 9: Build verification script

**Files:**
- Create: `scripts/verify-sites.mjs`
- Modify: `package.json` (`"verify:sites": "node scripts/verify-sites.mjs"`)

- [ ] **Step 1: Write `scripts/verify-sites.mjs`**

```js
// Run after `npm run build`. Exits non-zero on the first failed check.
import fs from 'node:fs'
import path from 'node:path'
import { SITES } from '../shared/sites.js'

const dist = path.resolve('dist')
const fail = (m) => { console.error(`FAIL: ${m}`); process.exitCode = 1 }
const read = (...p) => fs.readFileSync(path.join(dist, ...p), 'utf8')
const other = { azaudios: 'smart', smart: 'azaudios' }

for (const site of Object.values(SITES)) {
  const expect = site.routes.map((r) => (r === '/' ? 'index.html' : `${r.slice(1)}.html`)).concat(['spa.html', 'robots.txt', 'sitemap.xml']).sort()
  const have = fs.readdirSync(path.join(dist, site.id)).sort()
  if (JSON.stringify(expect) !== JSON.stringify(have)) fail(`${site.id}: files ${have} != expected ${expect}`)

  for (const f of have.filter((x) => x.endsWith('.html') && x !== 'spa.html')) {
    const html = read(site.id, f)
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || ''
    if (!canonical.startsWith(site.origin) && !/amja/.test(f)) fail(`${site.id}/${f}: canonical ${canonical}`)
    if (canonical.startsWith(SITES[other[site.id]].origin)) fail(`${site.id}/${f}: canonical points at the other site`)
    if (!html.includes(`og:site_name" content="${site.brandName}"`)) fail(`${site.id}/${f}: og:site_name`)
    if (site.id === 'smart') {
      if (/azaudios\.com\/(?!$)/.test(html.replace(/contact@azaudios\.com/g, '').replace(/https:\/\/azaudios\.com['"]/g, ''))) fail(`smart/${f}: azaudios.com page link found`)
      if (/Canada|province/i.test(html)) fail(`smart/${f}: Canada/province wording`)
      if (/instagram\.com|facebook\.com/i.test(html)) fail(`smart/${f}: social link on the new site`)
      if (/Call AZ Audio|AZ Audio Division/.test(html)) fail(`smart/${f}: old brand string`)
    }
  }
  if (!read(site.id, 'robots.txt').includes(`${site.origin}/sitemap.xml`)) fail(`${site.id}: robots.txt sitemap line`)
  const sitemap = read(site.id, 'sitemap.xml')
  for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) if (!m[1].startsWith(site.origin)) fail(`${site.id}: sitemap URL ${m[1]}`)
}
for (const f of ['index.html', 'robots.txt', 'sitemap.xml']) if (fs.existsSync(path.join(dist, f))) fail(`dist/${f} must not exist at the root`)
if (!process.exitCode) console.log('verify-sites: all checks passed')
```
The `azaudios.com` link check on the smart site tolerates the two deliberate links (the footer and About "→ AZ Audio Solutions" and the "Our audio company" link target `https://azaudios.com`) and the email address; any other `azaudios.com/...` path link fails. If a deliberate link legitimately appears with a path, adjust the regex in this script and say why in the commit.

- [ ] **Step 2: Run** — `npm run build && npm run verify:sites` → prints `verify-sites: all checks passed`. Fix any failure at its source (not by loosening the script).

- [ ] **Step 3: Commit** — `git add scripts/verify-sites.mjs package.json && git commit -m "test: verify the built output of both sites"`

---

### Task 10: Local preview check

- [ ] **Step 1:** `npm run build`, then `npx vite preview --port 4173`. In a browser (or the preview tools) open `http://localhost:4173/smart/index.html`, `/smart/connected-home.html`, `/smart/commercial-audio.html`, `/smart/about.html`, `/smart/contact.html`, and the same for `/azaudios/…`. (Preview serves static files and does not run Vercel host rewrites; the folders are reachable directly by design.)
- [ ] **Step 2:** For each page check: no console errors; the header shows the wordmark (smart) or logo (azaudios); the smart footer has no social icons and shows "by AZ Audio Solutions LLC" and the back-link; azaudios nav shows "Homes & businesses → AZ Smart Touch"; the quote form on `/smart/contact.html` shows the same-company note; at 375px and 1280px widths nothing overflows.
- [ ] **Step 3:** Local API check: `npm run dev`, then `node scripts/test-lead-api.mjs` and `node scripts/test-home-quote.mjs` still pass. Send one test quote with the header `Host: azsmarttouch.com` (`curl -H "Host: azsmarttouch.com" -X POST localhost:3001/api/quote …` using the existing script's payload) with `EMAIL_USER`/`EMAIL_PASSWORD` unset: expect the existing "Email service is not configured" error (the identity code ran before it). Real mail delivery is checked in Task 11.
- [ ] **Step 4:** Record results in the commit message of the last fix, or note "no changes needed".

---

### Task 11: Go-live, live checks and monitoring

**Files:**
- Create: `scripts/check-live.mjs`

Owner tasks are marked **[owner]**; Claude cannot buy the domain, change DNS or click through registrar/Vercel purchase flows.

- [ ] **Step 1: `scripts/check-live.mjs`** — run after the domain is attached to the Vercel project:

```js
// usage: node scripts/check-live.mjs
const AZ = 'https://azaudios.com', SM = 'https://azsmarttouch.com'
let bad = 0
const check = (ok, msg) => { if (!ok) { bad++; console.error(`FAIL: ${msg}`) } else console.log(`ok: ${msg}`) }
const get = (u) => fetch(u, { redirect: 'manual' })

for (const [path, dest] of [
  ['/connected-home?service=connected-home&package=plus', `${SM}/connected-home?service=connected-home&package=plus`],
  ['/commercial-audio', `${SM}/commercial-audio`],
  ['/home-quote', `${SM}/home-quote`],
  ['/residential-audio', `${SM}/connected-home`],
]) {
  const r = await get(`${AZ}${path}`)
  check(r.status === 301 && r.headers.get('location') === dest, `${path} -> 301 ${dest} (got ${r.status} ${r.headers.get('location')})`)
}
for (const [origin, path, mustNot] of [
  [SM, '/', 'masjid'], [SM, '/connected-home', 'azaudios.com/connected-home'], [AZ, '/', 'AZ Smart Touch |'],
]) {
  const html = await (await get(`${origin}${path}`)).text()
  check(!html.toLowerCase().includes(mustNot.toLowerCase()) || path === '/connected-home', `${origin}${path} does not contain "${mustNot}"`)
}
for (const [origin, other] of [[AZ, SM], [SM, AZ]]) {
  const robots = await (await get(`${origin}/robots.txt`)).text()
  check(robots.includes(`${origin}/sitemap.xml`) && !robots.includes(other), `${origin}/robots.txt points at its own sitemap`)
  const html = await (await get(`${origin}/about`)).text()
  check(html.includes(`<link rel="canonical" href="${origin}/about"`), `${origin}/about canonical`)
}
check((await get(`${SM}/masjid-sound-solutions`)).status !== 301, 'smart host does not redirect masjid path')
process.exit(bad ? 1 : 0)
```

- [ ] **Step 2: [owner]** Buy azsmarttouch.com at a registrar of the owner's choice.
- [ ] **Step 3: [owner]** Check whether trading as "AZ Smart Touch" needs a Pennsylvania fictitious-name registration (unverified here; confirm with the state or an adviser before launch).
- [ ] **Step 4: Preview deploy** — deploy the branch as a **preview** (not production) using the owner's Vercel access. Open `<preview-url>/smart/index.html` and `<preview-url>/azaudios/index.html` and repeat the Task 10 checks. Host-based behaviour cannot be exercised on a `*.vercel.app` URL, so it is verified in Step 7.
- [ ] **Step 5: [owner]** Before the 301s go live: add azsmarttouch.com as a Search Console property; record the baseline (clicks and impressions for the four moved paths, home leads and business leads for the last 90 days); set the rollback trigger (for example "home leads down more than X% for 6 weeks").
- [ ] **Step 6: [owner]** Add azsmarttouch.com (and `www`, matching azaudios.com's current setting in the Vercel dashboard) to the Vercel project; add the DNS records Vercel shows. Claude reads the exact records back from the Vercel dashboard values the owner pastes, and never guesses them.
- [ ] **Step 7: Production deploy and live checks** — only after the owner approves the merge. Then `node scripts/check-live.mjs` → all `ok`. Send one real test lead from each domain: the notification email must arrive in the inbox with the right sender name (`AZ Smart Touch` / `AZ Audio Solutions`) and the `Site:` line.
- [ ] **Step 8: Monitoring** — submit `https://azsmarttouch.com/sitemap.xml` in Search Console; review 404s, index coverage and lead counts at weeks 1, 4 and 8; if the rollback trigger is met, revert the `vercel.json` commit and redeploy.

---

## Self-Review (run against the spec)

- Spec section 1 (site config) → Task 1; section 2 (routes, duplicated pages, own `/`, USA only) → Tasks 3, 7, 8; section 3 (build, rewrites, redirects, JSON-LD, canonicals, per-site robots/sitemap, noindex on folders) → Task 5; section 4 (brand, wordmark, no social links) → Tasks 1, 4; section 5 and 5a (three APIs, display name, cross-links, same-company note, privacy) → Tasks 4, 6, 7; section 6 (out of scope) → untouched; section 7 (rollout) → Task 11; section 8 (verification) → Tasks 5, 9, 10, 11.
- Decisions 1 to 15 map to tasks as follows: 7 (go ahead) → Task 11 baseline; 8 (commercial rewrite) → Task 7 Step 5; 9 (display name) → Task 6; 10 (packages) → Task 8; 11 (USA only) → Tasks 2, 4, 7, 9; 12 (photos later) → no task, nothing added; 13 (social) → Tasks 1, 4, 5; 14 (trims) → Tasks 1, 3, 4; 15 (no printed material) → Task 5 redirects only.
- Types and names checked across tasks: `SITES`, `siteForHost`, `siteServingRoute`, `resolveMeta(pathname, siteId)`, `render(url, siteId)`, `siteFromReq`, `mailIdentity`, `HOME_PACKAGES`, `SiteLink`, `SameCompanyNote`, `useSite` are used with the same signatures everywhere.
- Known unverified items (flagged, not guessed): Vercel's handling of `has`-host rewrites versus files, query-string preservation on redirects and `has.value` regex support are only proven by `check-live.mjs` after the domain is attached; `www` handling; whether the PA fictitious-name registration is required; the remaining JSON-LD content in `index.html` beyond line 60 was not read while planning (Task 5 Step 5 reads it).
- Order dependency: Task 3 creates stub `SmartHomePage`/`SmartAboutPage` so the build passes until Task 8 replaces them.
