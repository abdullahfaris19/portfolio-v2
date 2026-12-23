
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (hash) {
      const frame = requestAnimationFrame(() => {
        const sectionId = hash.slice(1)

        const section =
          document.getElementById(sectionId)

        if (section) {
          section.scrollIntoView({
            behavior: reducedMotion
              ? 'instant'
              : 'smooth',
            block: 'start',
          })
        } else {
          window.scrollTo({
            top: 0,
            behavior: 'instant',
          })
        }
      })

      return () => cancelAnimationFrame(frame)
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname, hash])

  return null
}

export default ScrollToTop
