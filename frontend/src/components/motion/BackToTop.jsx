import { ArrowUp } from 'lucide-react'

import { motionConfig } from '../../config/motion'

const radius = 23

const circumference = 2 * Math.PI * radius

export default function BackToTop({
  progress = 0,
  scrollY = 0,
}) {
  const isVisible =
    scrollY > motionConfig.scroll.backToTopThreshold

  const dashOffset =
    circumference * (1 - progress)

  function scrollToTop() {
    const prefersReducedMotion =
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion
        ? 'instant'
        : 'smooth',
    })
  }

  return (
    <button
      type="button"
      className={`back-to-top ${
        isVisible
          ? 'back-to-top-visible'
          : ''
      }`}
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      disabled={!isVisible}
      title="Back to top"
    >
      <svg
        className="back-to-top-progress"
        viewBox="0 0 52 52"
        aria-hidden="true"
      >
        <circle
          className="back-to-top-track"
          cx="26"
          cy="26"
          r={radius}
        />

        <circle
          className="back-to-top-ring"
          cx="26"
          cy="26"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 26 26)"
        />
      </svg>

      <ArrowUp
        size={21}
        strokeWidth={2}
        aria-hidden="true"
      />
    </button>
  )
}