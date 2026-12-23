
import {
  Mouse,
  ArrowDown,
} from 'lucide-react'

function ScrollIndicator() {
  const scrollToNextSection = () => {
    const section =
      document.getElementById('expertise')

    if (!section) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    section.focus({
      preventScroll: true,
    })

    section.scrollIntoView({
      behavior: reducedMotion
        ? 'instant'
        : 'smooth',
      block: 'start',
    })
  }

  return (
    <button
      type="button"
      onClick={scrollToNextSection}
      className="hero-scroll-indicator"
    >

      <Mouse
        size={18}
        aria-hidden="true"
      />

      <span>Scroll to explore</span>

      <ArrowDown
        size={16}
        className="hero-scroll-arrow"
        aria-hidden="true"
      />

    </button>
  )
}

export default ScrollIndicator
