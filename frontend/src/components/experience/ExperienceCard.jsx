
import {
  useId,
  useRef,
  useState,
} from 'react'

import { Link } from 'react-router-dom'

import {
  CalendarDays,
  BriefcaseBusiness,
  FolderCode,
  ArrowUpRight,
  ChevronDown,
  Zap,
} from 'lucide-react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

import TechnologyIcon from '../technology/TechnologyIcon'

import ExperienceStatus from './ExperienceStatus'

import ExperienceDetails from './ExperienceDetails'

gsap.registerPlugin(useGSAP, ScrollTrigger)

function formatDate(value) {
  if (!value) return 'Present'

  const date = new Date(`${value}T00:00:00Z`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function OrganizationLogo({ experience }) {
  const [imageFailed, setImageFailed] =
    useState(false)

  const logoUrl = experience.logo
    ? `${import.meta.env.BASE_URL}${experience.logo}`
    : null

  return (
    <div className="experience-organization-logo">

      {logoUrl && !imageFailed ? (

        <img
          src={logoUrl}
          alt={`${experience.organization} logo`}
          width="64"
          height="64"
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />

      ) : (

        <span aria-hidden="true">
          {experience.initials}
        </span>

      )}

    </div>
  )
}

function ExperienceCard({
  experience,
  defaultExpanded = false,
}) {
  const cardRef = useRef(null)
  const panelRef = useRef(null)
  const contentRef = useRef(null)

  const [expanded, setExpanded] =
    useState(defaultExpanded)

  const panelId = useId()
  const buttonId = useId()

  useGSAP(() => {
    const panel = panelRef.current
    const content = contentRef.current

    if (!panel || !content) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    // Make expanded content accessible immediately.
    if (expanded) {
      panel.hidden = false
    }

    const finishAnimation = () => {
      if (expanded) {
        gsap.set(panel, {
          height: 'auto',
          opacity: 1,
          overflow: 'visible',
        })
      } else {
        panel.hidden = true

        gsap.set(panel, {
          height: 0,
          opacity: 0,
          overflow: 'hidden',
        })
      }

      ScrollTrigger.refresh()
    }

    if (reducedMotion) {
      finishAnimation()
      return
    }

    if (!expanded && panel.hidden) {
      return
    }

    const animation = gsap.to(panel, {
      height: expanded
        ? content.scrollHeight
        : 0,

      opacity: expanded ? 1 : 0,

      duration: 0.45,

      ease: 'power3.inOut',

      overflow: 'hidden',

      overwrite: 'auto',

      onComplete: finishAnimation,
    })

    return () => {
      animation.kill()
    }

  }, {
    scope: cardRef,
    dependencies: [expanded],
    revertOnUpdate: false,
  })

  const duration =
    `${formatDate(experience.startDate)} — ${
      formatDate(experience.endDate)
    }`

  const technologies =
    experience.technologies || []

  return (
    <article
      ref={cardRef}
      className={
        `experience-card ${
          expanded ? 'is-expanded' : ''
        }`
      }
    >

      <div className="experience-card-summary">

        <div className="experience-card-header">

          <OrganizationLogo
            experience={experience}
          />

          <div className="experience-role-info">

            <h3>{experience.role}</h3>

            <p>{experience.organization}</p>

          </div>

          <ExperienceStatus
            status={experience.status}
          />

        </div>

        <div className="experience-meta">

          <span>
            <CalendarDays
              size={16}
              aria-hidden="true"
            />

            {duration}
          </span>

          <span>
            <BriefcaseBusiness
              size={16}
              aria-hidden="true"
            />

            {experience.employmentType}
          </span>

        </div>

        {experience.program && (

          <p className="experience-program">
            {experience.program}
          </p>

        )}

        <p className="experience-description">
          {experience.description}
        </p>

        {experience.project && (

          <div className="experience-project">

            <div className="experience-project-icon">

              <FolderCode
                size={25}
                aria-hidden="true"
              />

            </div>

            <div className="experience-project-content">

              <span className="experience-small-label">
                Internship project
              </span>

              <h4>{experience.project.title}</h4>

              <span className="experience-project-type">
                {experience.project.type}
              </span>

              <p>{experience.project.description}</p>

              {experience.project.slug && (

                <Link
                  to={`/projects/${experience.project.slug}`}
                  className="experience-project-link"
                >
                  Explore project case study

                  <ArrowUpRight
                    size={17}
                    aria-hidden="true"
                  />

                </Link>

              )}

            </div>

          </div>

        )}

        {technologies.length > 0 && (

          <div className="experience-technology-section">

            <span className="experience-small-label">
              Technologies used
            </span>

            <ul className="experience-technologies">

              {technologies.map((technology) => (

                <li key={technology.name}>

                  {technology.icon === 'vite' ? (

                    <Zap
                      size={17}
                      aria-hidden="true"
                    />

                  ) : (

                    <TechnologyIcon
                      name={technology.icon}
                      className="experience-tech-icon"
                    />

                  )}

                  <span>{technology.name}</span>

                </li>

              ))}

            </ul>

          </div>

        )}

        <button
          id={buttonId}
          type="button"
          className="experience-expand-button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded(
            (previous) => !previous
          )}
        >

          <span>
            {expanded
              ? 'Show less'
              : 'Explore experience'}
          </span>

          <ChevronDown
            size={20}
            aria-hidden="true"
          />

        </button>

      </div>

      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!expanded}
        inert={!expanded}
        className="experience-expand-panel"
      >

        <div ref={contentRef}>

          <ExperienceDetails
            experience={experience}
          />

        </div>

      </div>

    </article>
  )
}

export default ExperienceCard
