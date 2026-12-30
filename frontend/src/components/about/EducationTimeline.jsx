import { useRef } from 'react'

import {
  GraduationCap,
  Cloud,
  Languages,
  School,
  Award,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
} from 'lucide-react'

import {
  education,
} from '../../data/education'

import useEducationReveal from '../../hooks/useEducationReveal'

import EducationContentFeedback from './EducationContentFeedback'

const iconMap = {
  graduation: GraduationCap,
  cloud: Cloud,
  languages: Languages,
  school: School,
  award: Award,
}

// ======================================
// EDUCATION STATUS
// ======================================

function EducationStatus({ status }) {

  const completed =
    status === 'Completed'

  const paused =
    status === 'Paused'

  const Icon =
    completed
      ? CheckCircle2
      : Clock3

  const className =
    completed
      ? 'completed'
      : paused
        ? 'paused'
        : 'in-progress'

  return (
    <span
      className={`about-education-status ${className}`}
    >

      <Icon
        size={14}
        aria-hidden="true"
      />

      {status}

    </span>
  )
}

// ======================================
// EDUCATION CARD
// ======================================

function EducationCard({ item }) {

  const Icon =
    Object.hasOwn(iconMap, item.icon)
      ? iconMap[item.icon]
      : GraduationCap

  const highlights =
    item.highlights || []

  return (
    <li
      className="about-timeline-item about-reveal education-content-reveal"
    >

      <div
        className="about-timeline-marker"
        aria-hidden="true"
      >
        <Icon size={23} />
      </div>

      <article className="about-panel about-education-card">

        <div className="about-education-top">

          <span className="about-education-date">

            <CalendarDays
              size={15}
              aria-hidden="true"
            />

            {item.period}

          </span>

          <EducationStatus
            status={item.status}
          />

        </div>

        <h3>{item.qualification}</h3>

        {item.institution && (

          <p className="about-education-institution">
            {item.institution}
          </p>

        )}

        {/* API education metadata */}

        {item.source === 'api' && (

          <div className="education-academic-meta">

            {item.type && (
              <span>{item.type}</span>
            )}

            {item.fieldOfStudy && (
              <span>{item.fieldOfStudy}</span>
            )}

          </div>

        )}

        {item.description && (

          <p className="about-education-description">
            {item.description}
          </p>

        )}

        {item.grade && (

          <div className="education-grade">

            <Award
              size={17}
              aria-hidden="true"
            />

            <span>
              Grade: {item.grade}
            </span>

          </div>

        )}

        {highlights.length > 0 && (

          <ul
            className="about-tags"
            aria-label="Education highlights"
          >

            {highlights.map((highlight) => (

              <li key={highlight}>
                {highlight}
              </li>

            ))}

          </ul>

        )}

        {item.credentialUrl && (

          <a
            href={item.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="education-credential-link"
          >

            View credential

            <ExternalLink
              size={16}
              aria-hidden="true"
            />

          </a>

        )}

      </article>

    </li>
  )
}

// ======================================
// EDUCATION TIMELINE
// ======================================

function EducationTimeline({

  content = null,

}) {

  const sectionRef =
    useRef(null)

  const items =
    content
      ? content.timeline
      : education

  const loading =
    content?.loading === true

  const error =
    content?.error || null

  const state =
    loading
      ? 'loading'
      : error
        ? 'error'
        : 'ready'

  useEducationReveal(

    sectionRef,

    items,

    true,

    state
  )

  return (
    <section

      ref={sectionRef}

      className="about-section"

      aria-labelledby="education-title"
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">

          <span />

          04 / Academic background

        </p>

        <h2 id="education-title">

          The learning <span>journey.</span>

        </h2>

        <p>

          My academic qualifications and
          educational development.

        </p>

      </div>

      <div aria-busy={loading}>

        {loading || error || items.length === 0 ? (

          <EducationContentFeedback

            loading={loading}

            error={error}

            reload={content?.reload}
          />

        ) : (

          <ol className="about-education-timeline">

            <li
              className="about-timeline-decoration"
              aria-hidden="true"
            >

              <div className="about-timeline-track" />

              <div className="about-timeline-fill" />

            </li>

            {items.map((item) => (

              <EducationCard

                key={item.id}

                item={item}
              />

            ))}

          </ol>

        )}

      </div>

    </section>
  )
}

export default EducationTimeline