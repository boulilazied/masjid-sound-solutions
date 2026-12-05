import { createContext, useContext } from 'react'
import { SITES } from '../shared/sites.js'

const SiteContext = createContext(SITES.azaudios)

export function SiteProvider({ site, children }) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>
}

export const useSite = () => useContext(SiteContext)
