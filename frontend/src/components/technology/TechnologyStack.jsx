import {
  useMemo,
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

import TechnologyContentFeedback from './TechnologyContentFeedback'

import usePublicContent from '../../hooks/usePublicContent'

import {
  technologies,
  technologyCategories,
} from '../../data/technologies'

import {
  USE_API_SKILLS,
} from '../../config/skillContent'

import {
  adaptTechnologyCards,
  getTechnologyCategories,
  resolveTechnologyCategory,
  filterTechnologies,
} from '../../utils/technologyAdapter'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

// ======================================
// SHARED TECHNOLOGY PRESENTATION
// ======================================

function TechnologyStackSection({
  items,
  categories,
  loading = false,
  error = null,
  reload,
}) {

  const sectionRef = useRef(null)

  const gridRef = useRef(null)

  const [
    requestedCategory,
    setActiveCategory,
  ] = useState('all')

  const activeCategory =
    resolveTechnologyCategory(
      requestedCategory,
      categories
    )

  const filteredTechnologies = useMemo(
    () =>
      filterTechnologies(
        items,
        activeCategory
      ),

    [
      items,
      activeCategory,
    ]
  )

  const animationKey =
    filteredTechnologies
      .map((technology) => technology.id)
      .join('|')

  const ready =
    !loading && !error

  const getCategoryLabel = (id) => {
    return (
      categories.find(
        (category) => category.id === id
      )?.label || id
    )
  }

  // ====================================
  // SECTION ENTRANCE ANIMATION
  // ====================================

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

  // ====================================
  // CARD REVEAL AND FILTER ANIMATION
  // ====================================

  useGSAP(
    () => {

      if (!gridRef.current) return

      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',

        () => {

          if (!ready) return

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

      dependencies: [
        activeCategory,
        animationKey,
        ready,
      ],

      revertOnUpdate: true,
    }
  )

  // ====================================
  // SECTION
  // ====================================

  return (
    <section

      ref={sectionRef}

      id="technologies"

      className="technology-section section-padding"

      aria-label="Technology stack"
    >

      <div className="technology-section-glow" />

      <div className="site-container technology-section-container">

        {/* Section heading */}

        <div className="technology-section-intro">

          <SectionHeading

            label="02 / Technology Stack"

            title="Technologies I"

            highlight="work with."

            description="A growing collection of languages, frameworks and tools behind my digital projects."
          />

          {/* Dynamic category filters */}

          {ready && (
            <>

              <TechnologyFilters

                activeCategory={activeCategory}

                onCategoryChange={
                  setActiveCategory
                }

                categories={categories}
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

                {items.length}

                {' '}technologies

              </p>

            </>
          )}

        </div>

        {/* Technology grid */}

        <div

          ref={gridRef}

          className="technology-grid"

          aria-busy={loading}
        >

          {loading || error || items.length === 0 ? (

            <TechnologyContentFeedback

              loading={loading}

              error={error}

              onRetry={reload}
            />

          ) : (

            filteredTechnologies.map(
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
            )

          )}

        </div>

        {/* Existing footer text */}

        <p className="technology-bottom-note">

          Always learning. Always building.

        </p>

      </div>

    </section>
  )
}

// ======================================
// STATIC TECHNOLOGY STACK
// ======================================

function StaticTechnologyStack() {

  return (
    <TechnologyStackSection

      items={technologies}

      categories={technologyCategories}
    />
  )
}

// ======================================
// MONGODB TECHNOLOGY STACK
// ======================================

function ApiTechnologyStack() {

  const {
    data,

    loading,

    error,

    reload,
  } = usePublicContent(
    'groupedSkills'
  )

  const items = useMemo(
    () => adaptTechnologyCards(data),

    [data]
  )

  const categories = useMemo(
    () => getTechnologyCategories(items),

    [items]
  )

  return (
    <TechnologyStackSection

      items={items}

      categories={categories}

      loading={loading}

      error={error}

      reload={reload}
    />
  )
}

// ======================================
// TECHNOLOGY SOURCE SWITCH
// ======================================

function TechnologyStack() {

  return USE_API_SKILLS

    ? <ApiTechnologyStack />

    : <StaticTechnologyStack />
}

export default TechnologyStack