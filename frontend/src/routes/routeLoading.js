/**
 * Portfolio V2.0
 * Route-based JavaScript loading utilities.
 */

/**
 * Share the same import promise between route preloading
 * and React.lazy().
 */
export function createRouteLoader(importer) {
  let pending

  return function loadRoute() {
    if (!pending) {
      pending = Promise.resolve()
        .then(importer)
        .catch((error) => {
          // A failed speculative preload must not permanently
          // prevent a later navigation from attempting a load.
          pending = undefined

          throw error
        })
    }

    return pending
  }
}

/**
 * Identify the JavaScript module needed for a public route.
 */
export function matchPublicRoute(pathname) {
  if (typeof pathname !== 'string') {
    return null
  }

  const path =
    pathname.replace(/\/+$/, '') || '/'

  if (path === '/') {
    return 'Home'
  }

  if (/^\/projects$/i.test(path)) {
    return 'Projects'
  }

  if (/^\/about$/i.test(path)) {
    return 'About'
  }

  if (/^\/projects\/[^/]+$/i.test(path)) {
    return 'ProjectDetails'
  }

  return null
}

/**
 * Avoid unnecessary speculative downloads on slow
 * or data-saving connections.
 */
export function canPreload(connection) {
  if (!connection) {
    return true
  }

  if (connection.saveData) {
    return false
  }

  const slowConnections = [
    'slow-2g',
    '2g',
    '3g',
  ]

  return !slowConnections.includes(
    connection.effectiveType
  )
}

/**
 * Resolve internal HashRouter navigation links.
 *
 * External links, download links, ordinary anchors,
 * admin routes and current-page links are not preloaded.
 */
export function resolvePublicNavigation(
  href,
  currentHref
) {
  try {
    const current = new URL(currentHref)

    const target = new URL(
      href,
      current
    )

    if (target.origin !== current.origin) {
      return null
    }

    if (
      target.pathname !== current.pathname ||
      target.search !== current.search
    ) {
      return null
    }

    if (!target.hash.startsWith('#/')) {
      return null
    }

    const targetPath = target.hash
      .slice(1)
      .split(/[?#]/, 1)[0]

    const currentPath = current.hash
      .slice(1)
      .split(/[?#]/, 1)[0] || '/'

    if (targetPath === currentPath) {
      return null
    }

    return matchPublicRoute(targetPath)

  } catch {
    return null
  }
}