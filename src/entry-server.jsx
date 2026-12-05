import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App'
import { SiteProvider } from './site-context'
import { SITES } from '../shared/sites.js'

// Build-time entry used by scripts/prerender.mjs: renders one route of one site to static HTML
// so crawlers and link previews get real content before JavaScript runs.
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
