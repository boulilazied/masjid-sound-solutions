import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { resolveMeta } from '../seo-meta.js'
import { useSite } from '../site-context'

// Per-route metadata tables live in src/seo-meta.js (plain JS so tests and scripts/prerender.mjs
// can read them without JSX). Re-exported here for existing imports.
export { META, resolveMeta } from '../seo-meta.js'

function upsertMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

// Single component, mounted once in Layout. Updates <title>, meta description, canonical and
// Open Graph / Twitter tags on every client-side route change so each route exposes correct,
// crawlable metadata in this Vite SPA.
export default function RouteSeo() {
  const { pathname } = useLocation()
  const site = useSite()

  useEffect(() => {
    const meta = resolveMeta(pathname, site.id)

    document.title = meta.title
    upsertMeta('name', 'description', meta.description)
    upsertCanonical(meta.canonical)
    upsertMeta('name', 'robots', meta.robots)

    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:site_name', meta.siteName)
    upsertMeta('property', 'og:title', meta.title)
    upsertMeta('property', 'og:description', meta.description)
    upsertMeta('property', 'og:url', meta.canonical)
    upsertMeta('property', 'og:image', meta.image)

    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', meta.title)
    upsertMeta('name', 'twitter:description', meta.description)
    upsertMeta('name', 'twitter:image', meta.image)
  }, [pathname, site.id])

  return null
}
