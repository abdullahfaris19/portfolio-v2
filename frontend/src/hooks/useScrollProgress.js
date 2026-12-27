import {
  useEffect,
  useState,
} from 'react'

function getScrollState() {
  if (typeof window === 'undefined') {
    return {
      progress: 0,
      scrollY: 0,
    }
  }

  const scrollY = Math.max(0, window.scrollY)

  const scrollableHeight = Math.max(
    0,
    document.documentElement.scrollHeight -
      window.innerHeight
  )

  const progress =
    scrollableHeight > 0
      ? Math.min(1, scrollY / scrollableHeight)
      : 0

  return {
    progress,
    scrollY,
  }
}

export default function useScrollProgress() {
  const [state, setState] = useState(getScrollState)

  useEffect(() => {
    let frameId = null

    function update() {
      frameId = null

      const nextState = getScrollState()

      setState((previous) => {
        if (
          previous.progress === nextState.progress &&
          previous.scrollY === nextState.scrollY
        ) {
          return previous
        }

        return nextState
      })
    }

    function scheduleUpdate() {
      if (frameId !== null) {
        return
      }

      frameId = window.requestAnimationFrame(update)
    }

    window.addEventListener(
      'scroll',
      scheduleUpdate,
      { passive: true }
    )

    window.addEventListener(
      'resize',
      scheduleUpdate
    )

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null

    observer?.observe(document.body)

    scheduleUpdate()

    return () => {
      window.removeEventListener(
        'scroll',
        scheduleUpdate
      )

      window.removeEventListener(
        'resize',
        scheduleUpdate
      )

      observer?.disconnect()

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [])

  return state
}