
import { useEffect, useState } from 'react'

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    const handleChange = (event) => {
      setReducedMotion(event.matches)
    }

    mediaQuery.addEventListener(
      'change',
      handleChange
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleChange
      )
    }
  }, [])

  return reducedMotion
}

export default useReducedMotion
