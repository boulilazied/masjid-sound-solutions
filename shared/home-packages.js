// Single source for package names, short names, prices and summaries (owner-confirmed values,
// copied from the live /connected-home page). Pages read prices from here, never hardcode them.
// Not to be confused with HOME_PACKAGES in home-inquiry.js, which only maps ids to names.
export const HOME_PACKAGE_DETAILS = {
  essential: {
    name: 'Essential Home Security',
    short: 'Essential',
    price: '$6,500',
    summary: 'A professionally installed security foundation.',
  },
  plus: {
    name: 'Smart Home Plus',
    short: 'Plus',
    price: '$8,500',
    summary: 'Everything in Essential Home Security, plus everyday automation.',
  },
  complete: {
    name: 'Complete Connected Home',
    short: 'Complete',
    price: '$12,500',
    summary: 'For larger homes or wider property coverage.',
  },
}
