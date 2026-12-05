# azsmarttouch.com: second domain for homes and businesses

Date: 2026-12-03 · Status: draft for review · Repo: `D:\work\masjid_sound_solutions`

## Goal

Keep **azaudios.com** for masjids, schools and related audio work. Add **azsmarttouch.com** for
homes and businesses. One codebase, one Vercel project, two domains.

## Decisions already made (owner)

| # | Decision |
|---|---|
| 1 | One codebase, one Vercel project, both domains attached. |
| 2 | azaudios.com keeps: `/`, `/masjid-sound-solutions`, `/school-systems`, `/amja`, `/services`, `/event-rental-services`, `/about`, `/contact`, `/privacy`. |
| 3 | azsmarttouch.com gets: new `/`, `/connected-home`, `/commercial-audio`, `/about`, `/contact`, `/privacy`. |
| 4 | New brand shown as a text wordmark "AZ Smart Touch" until the owner supplies a logo; footer says "by AZ Audio Solutions". |
| 5 | The owner buys the domain. Claude cannot buy it or change DNS. |
| 6 | Leads keep going to the same inbox (contact@azaudios.com). No mailbox on the new domain at launch. |
| 7 | Go ahead with the split (owner, 2026-12-03). A baseline and rollback trigger are still recorded (rollout step 5). |
| 8 | `/commercial-audio` on the new site is rewritten for businesses (offices, retail, paging, conferencing), no school content, with a link to `/school-systems` on azaudios.com. |
| 9 | Email display name is "AZ Smart Touch" for leads from the new site; the address stays the same. Supersedes the "same sender" part of 6. |
| 10 | Packages are final: Essential Home Security $6,500, Smart Home Plus $8,500, Complete Connected Home $12,500 (`ConnectedHomePage.jsx:23-63`). |
| 11 | Service area is the USA only for the new site: remove "province" and any Canada wording there. (azaudios.com copy says "USA and Canada"; unchanged unless the owner says otherwise.) |
| 12 | Proof of work: the owner will supply real install photos later. Until then the page keeps its current images and adds no new proof claims. |
| 13 | New site has no social links until the owner creates AZ Smart Touch profiles and supplies the URLs; the new site's JSON-LD `sameAs` stays empty until then. |
| 14 | Scope trims accepted: (1) build-time per-site pages plus a minimal runtime hostname check, `?site=` for local dev only; (2) `shared/sites.js` starts with origin, brandName, routes, logo, social links; (3) the new site gets its own `/` page, not a redirect to `/connected-home`; (4) About written separately per site, Contact and Privacy shared with the brand and legal entity as variables. |
| 15 | No printed or emailed material points at the old URLs that matters; the 301s are enough. |

## Facts verified in the repo

- `src/App.jsx:36-52` defines all routes in one React Router tree.
- `src/components/Seo.jsx:5` hardcodes `SITE = 'https://azaudios.com'`; `META` (per-route title, description, image) is also read by `scripts/prerender.mjs`.
- `scripts/prerender.mjs` writes one HTML file per `META` route into `dist/` (`/` becomes `index.html`, `/x` becomes `x.html`) and throws if `vercel.json` lacks a matching rewrite. Two sites both have `/`, `/about`, `/contact` and `/privacy`, so the current flat output **would overwrite itself**. Per-site output folders are required.
- `vercel.json` has per-path rewrites to `*.html` and a catch-all to `/spa.html`.
- `public/robots.txt` and `public/sitemap.xml` are static and name azaudios.com only.
- `api/lead.js` uses `process.env.SITE_ORIGIN || 'https://azaudios.com'` for the guide link and has azaudios.com in the email footer (lines 194, 215-217, 268-269). `api/quote.js` and `api/home-quote.js` also reference azaudios.com.
- `public/home-quote/` is a static page (index.html, app.js, style.css) for the home quote builder.
- Three form endpoints exist: `api/lead.js`, `api/quote.js`, `api/home-quote.js`. All three send mail with the display name `AZ Audio Solutions` (`lead.js:293,319`, `quote.js:92`, `home-quote.js:45`); `home-quote.js:45` hardcodes the recipient `contact@azaudios.com`.
- `ALLOWED_ORIGINS` exists only in `server/index.js:18` (the local dev Express server). The three Vercel API files contain no CORS allowlist (grep), so no allowlist change is needed in production. Correction of an earlier draft.
- The home quote builder is `public/home-quote/index.html` embedded as an iframe by `src/components/HomeQuoteBuilder.jsx:22`. It is not a React route.
- `index.html` carries Organization JSON-LD with `sameAs` social links (lines 43-61); it is one entity today.
- `public/guides/masjid-sound-guide.pdf` is in shared `public/`, so it is reachable by direct URL on any host.
- Pages that belong to the home division today: `ConnectedHomePage`, `HomeQuoteBuilder`, images in `public/home-offer/` and `public/smart-home/`.

## Design

### 1. Site config (`shared/sites.js`)

One object per site, starting minimal: `id`, `origin`, `brandName`, `routes`, `logo`, `ogImage`, `sameAs`
(empty for the new site until profiles exist). More fields are added only when a page needs them.
Everything that today hardcodes azaudios.com reads from here. Package names and prices live in one shared
data file used by every page that shows them.
Site selection: the build writes per-site pages; a minimal runtime hostname check tells the client app which
site it is on (for the 404 rule). Unknown hosts (previews, localhost) default to azaudios.com;
`?site=smart` works in local dev only.

### 2. Routes

- Each site lists the routes it serves. A route not in the current site's list renders the 404 page with `noindex`.
- Pages on the new site are **duplicated and rewritten** where the audience or brand differs; they are not word-for-word copies. A page may exist in two versions, one per site (owner instruction, 2026-12-03). The only limit is the claims policy in `CLAUDE.md`: rewritten text may not add facts, metrics, guarantees or social proof the owner has not supplied. Prices and package names are taken from the owner, not guessed.
- The new smart home page (`/` on azsmarttouch.com) is written for homes and businesses and may be new copy.
- `/about` is written separately for each site. `/contact` and `/privacy` are shared, with the brand name and the legal entity ("AZ Audio Solutions LLC") as variables.
- The new `/` is its own page, not a redirect to `/connected-home`. Service area wording on the new site is **USA only** (no Canada, no "province").

### 3. Build and hosting

- `prerender.mjs` loops over sites and writes `dist/azaudios/*.html` and `dist/smart/*.html`; each site's `robots.txt` and `sitemap.xml` are generated from its route list.
- `vercel.json` rewrites use `has: [{ "type": "host", "value": "azsmarttouch.com" }]` (and `www.`) to serve `/smart/...` files; the existing rules get the matching host condition for azaudios.com. Each site keeps its own catch-all to its own `spa.html`.
- The prerender "missing rewrite" check is kept, per site.
- **Redirects:** azaudios.com `/connected-home`, `/commercial-audio`, `/home-quote` and `/residential-audio` → 301 straight to the final URL on azsmarttouch.com in one hop (`/residential-audio` goes to `/connected-home`, not via a chain). Query strings are preserved. Every redirect is host-scoped with `has: host`, so it can never fire on the new domain or a preview URL and loop.
- `www`: **decision needed** (match azaudios.com's current behaviour, to be checked in the Vercel dashboard; unverified here).
- Each site gets its own Organization JSON-LD (name, URL, `sameAs`); the new site does not inherit azaudios.com's entity or social links until the owner decides on social profiles.
- Each page has a self-referencing canonical on its own domain. No cross-domain duplicate content is served.
- Static assets in `public/` stay shared by both hosts. Only `robots.txt` and `sitemap.xml` become per-site.

### 4. Brand

Text wordmark "AZ Smart Touch"; footer line "by AZ Audio Solutions"; same phone numbers and contact@azaudios.com. No social links until AZ Smart Touch profiles exist. The logo is one swappable file in `shared/sites.js`. Colours and layout reuse the current palette. A distinct palette is out of scope.

### 5. Leads

Forms and APIs are shared. The change covers **all three** endpoints (`lead.js`, `quote.js`, `home-quote.js`). Each submission carries a `site` field; the notification email subject and body show it. The mailbox stays the same (decision 6) and the email display name is "AZ Smart Touch" for leads from the new site (decision 9). `SITE_ORIGIN` is no longer a single value: the API derives the origin from the request host. No CORS change in production (see Facts). The Masjid Sound Guide PDF is offered only on azaudios.com; its file stays reachable by direct URL, which is accepted.
The iframe `public/home-quote/` is served on both hosts; its brand strings are read from the same site config.

### 5a. Brand strings and cross-links (from the customer review)

- A task lists every hardcoded brand string (`AZ Audio`, `AZaudios.com`, `contact@azaudios.com`, "AZ Audio Division", the sticky "Call AZ Audio" button) in `ConnectedHomePage.jsx`, `CommercialAudioPage.jsx`, `Layout.jsx`, `Seo.jsx`, `HomePage.jsx`, `QuoteForm.jsx` and the three APIs, and decides each: read from `shared/sites.js`, or keep deliberately.
- azaudios.com nav and home page get a visible "Homes and businesses → AZ Smart Touch" link; the existing internal links to `/connected-home` (`HomePage.jsx`, `Layout.jsx`) point to the new domain.
- The new site's footer and About page link back: "Masjids, schools and event rentals → AZ Audio Solutions". New `/commercial-audio` carries a short "Also from AZ Audio" block linking to services, event rental, masjid and school pages.
- Above every quote form and in the confirmation screen and email: one line stating AZ Smart Touch is a division of AZ Audio Solutions LLC and that replies come from contact@azaudios.com. The footer names the legal entity.
- `/privacy` on the new site names AZ Smart Touch, says it is operated by AZ Audio Solutions LLC, and says where submitted data goes (the same inbox). Any "we reply within X" promise is added only if the owner supplies X.

### 6. Out of scope

Mailbox or email domain on azsmarttouch.com, logo design, new packages or pricing, new marketing claims, Search Console and Analytics property changes (listed under rollout as owner tasks).

### 7. Rollout (owner tasks marked **[owner]**)

1. **[owner]** Buy azsmarttouch.com.
2. Claude builds and previews both sites on a Vercel preview URL (no DNS needed).
3. **[owner]** Add the domain to the Vercel project; Claude supplies the exact DNS records shown by Vercel.
4. Redirects go live in the same deploy that makes the new domain live, never before it resolves.
5. **[owner]** Before the 301s go live: add azsmarttouch.com as a Search Console property, record a baseline (clicks and impressions for the four moved paths, leads by division for the last 90 days). After launch: submit the new sitemap and review at weeks 1, 4 and 8 (404s, index coverage, lead counts). Google's Change of Address tool is not used (it is for whole-site moves). Rollback is a single `vercel.json` revert; the owner sets the trigger (for example "home leads fall more than X% for 6 weeks"). Whether Search Console or analytics exist today is unverified.

### 8. Verification

- Both builds complete; each site's `dist/<site>/` contains exactly its route list.
- No azaudios.com canonical on the new site and no azsmarttouch.com canonical on the old one (grep of built HTML).
- Each sitemap lists only its own URLs; each `robots.txt` points to its own sitemap.
- The four redirected paths return 301 to the right destination; moved pages return 404 on the wrong host.
- A test lead from each domain arrives with the right `site` value.
- Local preview of both hosts (hosts-file or `?site=`) checked at phone and desktop widths.

## Remaining items for the owner (none block the plan; each blocks launch as noted)

- **Real install photos** (decision 12): supplied later; the page uses its current images until then. Launch is not blocked, but no new proof claims go in without them.
- **Logo** (decision 4): text wordmark at launch, swapped when supplied.
- **New social profiles** (decision 13): links added when the URLs exist.
- **Domain purchase** (rollout 1) and **adding it to Vercel** (rollout 3): blocks go-live only.
- **`www` handling:** check azaudios.com's current setting in the Vercel dashboard and match it (unverified here).
- **Rollback trigger and go/no-go numbers** (rollout 5): the owner sets "X%" after the baseline is recorded.
- **Response-time promise** on forms: added only if the owner supplies the figure.
- **Printed or emailed material:** the owner stated none matters (decision 15); the 301s cover stray links.

## Risks

- **SEO dip:** moving `/connected-home`, `/commercial-audio` and `/home-quote` to a brand-new domain resets their authority; rankings may fall before recovering. Not quantifiable from here. Mitigation: one-hop 301s, baseline and week 1/4/8 reviews, one-revert rollback.
- **Mixed identity:** the new site emails from an azaudios.com address under the display name "AZ Smart Touch". Mitigated by the "same company" line near every form (5a); a mailbox on the new domain is a possible later change.
- **Two versions of some pages:** duplicating pages means offer changes must be made in two places. The owner accepted this; pricing and package data should live in one shared data file so they cannot drift.
