
import { useEffect, useState } from 'react'

import {
  ArrowUpRight,
  List,
} from 'lucide-react'

import {
  caseStudySections,
} from '../../data/caseStudies'

function CaseStudyNavigation({
  progress,
  sections = caseStudySections,
}) {
  const [activeSection, setActiveSection] =
  useState(sections[0]?.id || 'overview')

  useEffect(() => {
    let frameId = null

    const updateActiveSection = () => {
      frameId = null

      const headerHeight =
        parseFloat(
          getComputedStyle(
            document.documentElement
          ).getPropertyValue('--header-height')
        ) || 112

      const offset = headerHeight + 60

      let currentSection =
  sections[0]?.id || 'overview'

for (const section of sections) {
        const element =
          document.getElementById(section.id)

        if (
          element &&
          element.getBoundingClientRect().top <= offset
        ) {
          currentSection = section.id
        }
      }

      setActiveSection(currentSection)
    }

    const handleScroll = () => {
      if (frameId !== null) return

      frameId = requestAnimationFrame(
        updateActiveSection
      )
    }

    updateActiveSection()

    window.addEventListener(
      'scroll',
      handleScroll,
      { passive: true }
    )

    window.addEventListener(
      'resize',
      handleScroll
    )

    return () => {
      window.removeEventListener(
        'scroll',
        handleScroll
      )

      window.removeEventListener(
        'resize',
        handleScroll
      )

      if (frameId !== null) {
        cancelAnimationFrame(frameId)
      }
    }
  }, [sections])

  const scrollToSection = (id) => {
    const element = document.getElementById(id)

    if (!element) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    element.focus({ preventScroll: true })

    element.scrollIntoView({
      behavior: reducedMotion ? 'instant' : 'smooth',
      block: 'start',
    })

    setActiveSection(id)
  }

  return (
    <aside className="case-sidebar">

      <nav
        className="case-navigation"
        aria-label="Case study sections"
      >

        <div className="case-navigation-heading">
          <List size={17} aria-hidden="true" />
          On this page
        </div>

        <div className="case-nav-progress">

          <div className="case-nav-progress-label">
            <span>Reading progress</span>
            <strong>{Math.round(progress)}%</strong>
          </div>

          <div
            className="case-nav-progress-track"
            aria-hidden="true"
          >
            <div
              style={{ width: `${progress}%` }}
            />
          </div>

        </div>

        <div className="case-navigation-links">

          {sections.map(
            (section, index) => (

              <button
                key={section.id}
                type="button"
                className={
                  `case-nav-link ${
                    activeSection === section.id
                      ? 'is-active'
                      : ''
                  }`
                }
                aria-current={
                  activeSection === section.id
                    ? 'location'
                    : undefined
                }
                onClick={() =>
                  scrollToSection(section.id)
                }
              >

                <span className="case-nav-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span>{section.label}</span>

                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                />

              </button>

            )
          )}

        </div>

      </nav>

    </aside>
  )
}

export default CaseStudyNavigation
