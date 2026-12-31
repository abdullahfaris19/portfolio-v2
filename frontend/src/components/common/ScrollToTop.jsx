import {
  useLayoutEffect,
  useRef,
} from 'react'

import {
  useLocation,
  useNavigationType,
} from 'react-router-dom'

const scrollPositions = new Map()

const MAX_SAVED_POSITIONS = 100

function saveScrollPosition(key) {
  scrollPositions.delete(key)

  scrollPositions.set(
    key,
    window.scrollY
  )

  if (
    scrollPositions.size >
    MAX_SAVED_POSITIONS
  ) {
    const oldestKey =
      scrollPositions.keys().next().value

    scrollPositions.delete(oldestKey)
  }
}

export default function ScrollToTop() {
  const {
    pathname,
    hash,
    key,
  } = useLocation()

  const navigationType = useNavigationType()

  const previousLocationRef = useRef(null)

  useLayoutEffect(() => {
    const previousRestoration =
      window.history.scrollRestoration

    window.history.scrollRestoration = 'manual'

    return () => {
      window.history.scrollRestoration =
        previousRestoration
    }
  }, [])

  useLayoutEffect(() => {

    const previous = previousLocationRef.current

previousLocationRef.current = {
  pathname,
  hash,
}

if (
  previous &&
  previous.pathname === pathname &&
  previous.hash === hash &&
  navigationType !== 'POP'
) {
  return
}

    let frameId = null

    function restoreScroll() {
      if (hash) {
        let targetId = hash.slice(1)

        try {
          targetId = decodeURIComponent(targetId)
        } catch {
          // Keep the original ID if decoding fails.
        }

        const target =
          document.getElementById(targetId)

        if (target) {
          target.scrollIntoView({
            behavior: 'instant',
            block: 'start',
          })

          return
        }
      }

      const savedPosition =
        navigationType === 'POP'
          ? scrollPositions.get(key)
          : undefined

      window.scrollTo({
        top: savedPosition ?? 0,
        left: 0,
        behavior: 'instant',
      })
    }

    function handleRouteReady(event) {
  if (
    event.detail?.pathname === pathname &&
    event.detail?.key === key
  ) {
    restoreScroll()
  }
}

window.addEventListener(
  'portfolio:route-ready',
  handleRouteReady
)

restoreScroll()

frameId = window.requestAnimationFrame(
  restoreScroll
)

    return () => {
  window.removeEventListener(
    'portfolio:route-ready',
    handleRouteReady
  )

  saveScrollPosition(key)

  if (frameId !== null) {
    window.cancelAnimationFrame(frameId)
  }
}
  }, [
    pathname,
    hash,
    key,
    navigationType,
  ])

  return null
}