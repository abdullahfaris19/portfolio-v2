
import { useEffect, useState } from 'react'

function useReadingProgress(contentRef) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frameId = null

    const calculateProgress = () => {
      frameId = null

      const element = contentRef.current

      if (!element) return

      const rect = element.getBoundingClientRect()

      const readableHeight =
        rect.height - window.innerHeight

      const percentage =
        readableHeight > 0
          ? (-rect.top / readableHeight) * 100
          : rect.bottom <= window.innerHeight
            ? 100
            : 0

      setProgress(
        Math.min(100, Math.max(0, percentage))
      )
    }

    const handleScroll = () => {
      if (frameId !== null) return

      frameId = window.requestAnimationFrame(
        calculateProgress
      )
    }

    calculateProgress()

    window.addEventListener(
      'scroll',
      handleScroll,
      { passive: true }
    )

    window.addEventListener(
      'resize',
      handleScroll
    )

    let observer

    if (
      typeof ResizeObserver !== 'undefined' &&
      contentRef.current
    ) {
      observer = new ResizeObserver(handleScroll)

      observer.observe(contentRef.current)
    }

    return () => {
      window.removeEventListener(
        'scroll',
        handleScroll
      )

      window.removeEventListener(
        'resize',
        handleScroll
      )

      observer?.disconnect()

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [contentRef])

  return progress
}

export default useReadingProgress
