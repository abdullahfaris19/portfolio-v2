import { useEffect } from 'react'

import {
  canPreload,
  resolvePublicNavigation,
} from './routeLoading.js'

import {
  routeLoaders,
} from './routeLoaders.js'

const HOVER_DELAY = 150

function findNavigationLink(target) {
  if (!(target instanceof Element)) {
    return null
  }

  const link = target.closest('a[href]')

  if (!link) {
    return null
  }

  if (link.hasAttribute('download')) {
    return null
  }

  if (
    link.target &&
    link.target !== '_self'
  ) {
    return null
  }

  return link
}

export default function RoutePreloader() {
  useEffect(() => {
    let timer = null
    let pendingLink = null

    function cancelPreload() {
      if (timer !== null) {
        window.clearTimeout(timer)
      }

      timer = null
      pendingLink = null
    }

    function preloadLink(link) {
      if (!link) {
        return
      }

      if (
        !canPreload(
          window.navigator.connection
        )
      ) {
        return
      }

      const routeName =
        resolvePublicNavigation(
          link.href,
          window.location.href
        )

      if (!routeName) {
        return
      }

      const loader =
        routeLoaders[routeName]

      if (typeof loader !== 'function') {
        return
      }

      // Speculative loading should never produce an
      // unhandled rejection or a visible error overlay.
      loader().catch(() => {})
    }

    function handlePointerOver(event) {
      if (event.pointerType !== 'mouse') {
        return
      }

      const link =
        findNavigationLink(event.target)

      if (!link) {
        return
      }

      if (
        event.relatedTarget instanceof Node &&
        link.contains(event.relatedTarget)
      ) {
        return
      }

      cancelPreload()

      pendingLink = link

      timer = window.setTimeout(() => {
        preloadLink(link)

        timer = null
        pendingLink = null

      }, HOVER_DELAY)
    }

    function handlePointerOut(event) {
      const link =
        findNavigationLink(event.target)

      if (link !== pendingLink) {
        return
      }

      if (
        link &&
        event.relatedTarget instanceof Node &&
        link.contains(event.relatedTarget)
      ) {
        return
      }

      cancelPreload()
    }

    function handleFocus(event) {
      const link =
        findNavigationLink(event.target)

      if (link) {
        preloadLink(link)
      }
    }

    document.addEventListener(
      'pointerover',
      handlePointerOver
    )

    document.addEventListener(
      'pointerout',
      handlePointerOut
    )

    document.addEventListener(
      'focusin',
      handleFocus
    )

    return () => {
      cancelPreload()

      document.removeEventListener(
        'pointerover',
        handlePointerOver
      )

      document.removeEventListener(
        'pointerout',
        handlePointerOut
      )

      document.removeEventListener(
        'focusin',
        handleFocus
      )
    }
  }, [])

  return null
}