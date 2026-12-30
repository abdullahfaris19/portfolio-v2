import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  BriefcaseBusiness,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

import {
  getExperiences,
} from '../../data/experience'

import {
  USE_API_EXPERIENCES,
  LINK_API_EXPERIENCE_PROJECTS,
  EXPERIENCE_LEGACY_DETAIL_MAP,
} from '../../config/experienceContent'

import {
  adaptExperienceTimeline,
} from '../../utils/experienceAdapter'

import usePublicContent from '../../hooks/usePublicContent'

import ExperienceCard from './ExperienceCard'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

// ======================================
// TIMELINE VISUAL PRESENTATION
// ======================================

function ExperienceTimelineList({
  experiences,
}) {

  const timelineRef = useRef(null)

  const animationKey =
    experiences

      .map((experience) => experience.id)

      .join('|')

  // ====================================
  // TIMELINE AND CARD ANIMATIONS
  // ====================================

  useGSAP(() => {

    const timeline = timelineRef.current

    if (!timeline) return

    const media = gsap.matchMedia()

    media.add(

      '(prefers-reduced-motion: no-preference)',

      () => {

        // Animated experience cards

        const cards =
          timeline.querySelectorAll(
            '.experience-card-wrapper'
          )

        cards.forEach((element) => {

          gsap.fromTo(

            element,

            {
              y: 30,

              opacity: 0,
            },

            {
              y: 0,

              opacity: 1,

              duration: 0.65,

              ease: 'power3.out',

              clearProps: 'transform,opacity',

              scrollTrigger: {

                trigger: element,

                start: 'top 92%',

                once: true,
              },
            }
          )
        })

        // Animated timeline progress

        const timelineFill =
          timeline.querySelector(
            '.experience-timeline-fill'
          )

        if (timelineFill) {

          gsap.fromTo(

            timelineFill,

            {
              scaleY: 0,
            },

            {
              scaleY: 1,

              ease: 'none',

              scrollTrigger: {

                trigger: timeline,

                start: 'top 80%',

                end: 'bottom 65%',

                scrub: 0.6,

                invalidateOnRefresh: true,
              },
            }
          )
        }

        ScrollTrigger.refresh()
      }
    )

    return () => media.revert()

  }, {

    scope: timelineRef,

    dependencies: [animationKey],

    revertOnUpdate: true,
  })

  // Refresh positions when related project data
  // or experience content changes.

  useEffect(() => {

    ScrollTrigger.refresh()

  }, [experiences])

  return (
    <div

      ref={timelineRef}

      className="experience-timeline"
    >

      <div

        className="experience-timeline-track"

        aria-hidden="true"
      >

        <div className="experience-timeline-fill" />

      </div>

      <ol className="experience-timeline-list">

        {experiences.map((experience) => (

          <li

            key={experience.id}

            className="experience-timeline-item"
          >

            <div

              className="experience-timeline-marker"

              aria-hidden="true"
            >

              <BriefcaseBusiness size={22} />

            </div>

            <div className="about-reveal experience-card-wrapper">

              <ExperienceCard

                experience={experience}

                defaultExpanded={false}
              />

            </div>

          </li>

        ))}

      </ol>

    </div>
  )
}

// ======================================
// LOADING, ERROR AND EMPTY STATES
// ======================================

function ExperienceFeedback({

  loading = false,

  error = null,

  reload,

  api = false,

}) {

  if (loading) {

    return (
      <div

        className="about-panel experience-empty-state"

        role="status"
      >

        <LoaderCircle

          size={36}

          className="experience-loading-spinner"

          aria-hidden="true"
        />

        <h3>Loading professional experience</h3>

        <p>Fetching the latest experience records...</p>

      </div>
    )
  }

  if (error) {

    return (
      <div

        className="about-panel experience-empty-state"

        role="alert"
      >

        <AlertCircle
          size={36}
          aria-hidden="true"
        />

        <h3>Unable to load experience</h3>

        <p>

          Please check your connection and try again.

        </p>

        <button

          type="button"

          className="experience-content-button"

          onClick={reload}
        >

          Try again

        </button>

      </div>
    )
  }

  return (
    <div

      className="about-panel experience-empty-state"

      role="status"
    >

      <BriefcaseBusiness

        size={36}

        aria-hidden="true"
      />

      <h3>

        {api

          ? 'No published experience yet'

          : 'My professional journey'}

      </h3>

      <p>

        Professional experience will be added here.

      </p>

    </div>
  )
}

// ======================================
// ADAPT API RECORDS
// ======================================

function MappedExperienceRecords({
  items,

  catalog = null,
}) {

  const experiences = useMemo(

    () => adaptExperienceTimeline(

      items,

      catalog,

      {

        linkProjects:
          LINK_API_EXPERIENCE_PROJECTS,

        legacyDetailsById:
          EXPERIENCE_LEGACY_DETAIL_MAP,
      }
    ),

    [items, catalog]
  )

  return (
    <ExperienceTimelineList

      experiences={experiences}
    />
  )
}

// ======================================
// RELATED PROJECT CATALOG
// ======================================

function ExperienceRecordsWithProjects({
  items,
}) {

  const {

    data,

    loading,

    error,

    reload,

  } = usePublicContent('projectCatalog')

  return (
    <>

      <MappedExperienceRecords

        items={items}

        catalog={data}
      />

      {loading && (

        <p

          role="status"

          className="experience-related-feedback"
        >

          Loading related projects...

        </p>

      )}

      {error && (

        <div

          role="status"

          className="experience-related-feedback"
        >

          <p>

            Related project details are temporarily unavailable.

          </p>

          <button

            type="button"

            className="experience-content-button"

            onClick={reload}
          >

            Retry related projects

          </button>

        </div>

      )}

    </>
  )
}

// ======================================
// API EXPERIENCE RECORDS
// ======================================

function ApiExperienceRecords({
  items,
}) {

  const hasRelatedProjects =
    items.some(

      (record) =>
        record.relatedProjectIds?.length > 0
    )

  return hasRelatedProjects

    ? <ExperienceRecordsWithProjects items={items} />

    : <MappedExperienceRecords items={items} />
}

// ======================================
// PAGINATION
// ======================================

function ExperiencePagination({

  page,

  pagination,

  loading,

  onPageChange,

}) {

  if (

    page === 1

    && !pagination?.hasNextPage

  ) {

    return null
  }

  return (
    <nav

      className="experience-pagination"

      aria-label="Experience pagination"
    >

      <button

        type="button"

        className="experience-content-button"

        disabled={loading || page <= 1}

        onClick={() =>
          onPageChange(page - 1)
        }
      >

        <ChevronLeft
          size={16}
          aria-hidden="true"
        />

        Previous

      </button>

      <span aria-live="polite">

        Page {page}

        {pagination?.totalPages > 0

          ? ` of ${pagination.totalPages}`

          : ''}

      </span>

      <button

        type="button"

        className="experience-content-button"

        disabled={
          loading
          || !pagination?.hasNextPage
        }

        onClick={() =>
          onPageChange(page + 1)
        }
      >

        Next

        <ChevronRight
          size={16}
          aria-hidden="true"
        />

      </button>

    </nav>
  )
}

// ======================================
// MONGODB EXPERIENCE SOURCE
// ======================================

function ApiExperienceContent() {

  const [
    page,
    setPage,
  ] = useState(1)

  const {

    data,

    loading,

    error,

    reload,

  } = usePublicContent(

    'experiences',

    {

      page,

      limit: 50,

      sort: 'display-order',
    }
  )

  const items =
    data?.items || []

  return (
    <div aria-busy={loading}>

      {loading || error || items.length === 0 ? (

        <ExperienceFeedback

          api

          loading={loading}

          error={error}

          reload={reload}
        />

      ) : (

        <ApiExperienceRecords items={items} />

      )}

      <ExperiencePagination

        page={page}

        pagination={data?.pagination}

        loading={loading}

        onPageChange={setPage}
      />

    </div>
  )
}

// ======================================
// EXISTING STATIC EXPERIENCE SOURCE
// ======================================

function StaticExperienceContent() {

  const experiences =
    getExperiences()

  return experiences.length > 0

    ? <ExperienceTimelineList experiences={experiences} />

    : <ExperienceFeedback />
}

// ======================================
// MAIN EXPERIENCE SECTION
// ======================================

function ExperienceTimeline() {

  return (
    <section

      id="experience"

      className="about-section experience-section"

      aria-labelledby="experience-title"

      tabIndex={-1}
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">

          <span />

          05 / Professional experience

        </p>

        <h2 id="experience-title">

          Learning by <span>building.</span>

        </h2>

        <p>

          Turning academic knowledge into practical
          development experience through real-world
          projects and continuous learning.

        </p>

      </div>

      {USE_API_EXPERIENCES

        ? <ApiExperienceContent />

        : <StaticExperienceContent />}

    </section>
  )
}

export default ExperienceTimeline