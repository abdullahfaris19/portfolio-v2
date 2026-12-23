
import { useRef } from 'react'

import { Sun, Moon } from 'lucide-react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import useTheme from '../../hooks/useTheme'

gsap.registerPlugin(useGSAP)

function ThemeToggle() {
  const iconRef = useRef(null)

  const { isDark, toggleTheme } = useTheme()

  const label = isDark
    ? 'Switch to light mode'
    : 'Switch to dark mode'

  useGSAP(
    () => {
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      if (reducedMotion) return

      gsap.fromTo(
        iconRef.current,
        {
          rotation: -90,
          scale: 0.5,
          opacity: 0,
        },
        {
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'back.out(1.7)',
        }
      )
    },
    {
      scope: iconRef,
      dependencies: [isDark],
      revertOnUpdate: true,
    }
  )

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="theme-toggle"
    >

      <span
        ref={iconRef}
        className="theme-toggle-icon"
        aria-hidden="true"
      >

        {isDark ? (
          <Sun size={21} />
        ) : (
          <Moon size={21} />
        )}

      </span>

    </button>
  )
}

export default ThemeToggle
