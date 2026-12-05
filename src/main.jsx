import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { SiteProvider } from './site-context'
import { siteForHost } from '../shared/sites.js'
import './styles.css'
import './home-offer-fixes.css'
import './smart-theme.css'

// The hostname decides the site. ?site=smart is honoured in local dev only.
const override = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('site') : null
const site = siteForHost(window.location.hostname, override)
document.documentElement.dataset.site = site.id

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteProvider site={site}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </SiteProvider>
  </React.StrictMode>
)
