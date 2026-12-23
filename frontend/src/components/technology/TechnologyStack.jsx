
import {
  useRef,
  useState,
} from 'react'

import gsap from 'gsap'

import {
  ScrollTrigger,
} from 'gsap/ScrollTrigger'

import {
  useGSAP,
} from '@gsap/react'

import SectionHeading from '../ui/SectionHeading'

import TechnologyCard from './TechnologyCard'
import TechnologyFilters from './TechnologyFilters'

import {
  technologies,
  technologyCategories,
} from '../../data/technologies'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

function TechnologyStack() {
  const sectionRef = useRef(null)
  const gridRef = useRef(null)

  const [
    activeCategory,
    setActiveCategory,
  ] = useState('all')

  const filteredTechnologies =
    activeCategory === 'all'
      ? technologies
      : technologies.filter(
          (technology) =>
            technology.category ===
            activeCategory
        )

  const getCategoryLabel = (id) => {
    return (
      technologyCategories.find(
        (category) => category.id === id
      )?.label || id
    )
  }

  // Section entrance animation
  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          gsap.from(
            '.technology-section-intro',
            {
              y: 35,
              opacity: 0,
              duration: 0.85,
              ease: 'power3.out',

              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 85%',
                once: true,
              },
            }
          )
        }
      )

      return () => media.revert()
    },
    {
      scope: sectionRef,
    }
  )

  // Card reveal and filter transitions
  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const cards =
            gridRef.current.querySelectorAll(
              '.technology-card'
            )

          if (!cards.length) return

          gsap.fromTo(
            cards,
            {
              y: 24,
              opacity: 0,
              scale: 0.96,
            },
            {
              y: 0,
              opacity: 1,
              scale: 1,

              duration: 0.55,
              stagger: 0.045,
              ease: 'power3.out',

              clearProps:
                'transform,opacity',

              scrollTrigger: {
                trigger: gridRef.current,
                start: 'top 90%',
                once: true,
              },
            }
          )
        }
      )

      ScrollTrigger.refresh()

      return () => media.revert()
    },
    {
      scope: gridRef,
      dependencies: [activeCategory],
      revertOnUpdate: true,
    }
  )

  return (
    <section
      ref={sectionRef}
      id="technologies"
      className="technology-section section-padding"
      aria-label="Technology stack"
    >

      <div className="technology-section-glow" />

      <div className="site-container technology-section-container">

        <div className="technology-section-intro">

          <SectionHeading
            label="02 / Technology Stack"
            title="Technologies I"
            highlight="work with."
            description="A growing collection of languages, frameworks and tools behind my digital projects."
          />

          <TechnologyFilters
            activeCategory={activeCategory}
            onCategoryChange={
              setActiveCategory
            }
          />

          <p
            className="technology-result-count"
            aria-live="polite"
            aria-atomic="true"
          >

            Showing{' '}

            <span>
              {filteredTechnologies.length}
            </span>

            {' '}of{' '}

            {technologies.length}

            {' '}technologies

          </p>

        </div>

        <div
          ref={gridRef}
          className="technology-grid"
        >

          {filteredTechnologies.map(
            (technology) => (

              <TechnologyCard
                key={technology.id}
                technology={technology}
                categoryLabel={
                  getCategoryLabel(
                    technology.category
                  )
                }
              />

            )
          )}

        </div>

        <p className="technology-bottom-note">

          Always learning. Always building.

        </p>

      </div>

    </section>
  )
}

export default TechnologyStack
