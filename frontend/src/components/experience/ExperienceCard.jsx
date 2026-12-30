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
  MapPin,
  Monitor,
} from 'lucide-react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

import TechnologyIcon from '../technology/TechnologyIcon'

import ExperienceStatus from './ExperienceStatus'

import ExperienceDetails from './ExperienceDetails'

import {
  formatExperiencePeriod,
} from '../../utils/experienceAdapter'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

// ======================================
// COMPANY LOGO
// ======================================

function OrganizationLogo({ experience }) {

  const [
    failedUrl,
    setFailedUrl,
  ] = useState(null)

  const logoUrl =
    experience.logo

      ? experience.source === 'api'

        ? experience.logo

        : `${import.meta.env.BASE_URL}${experience.logo}`

      : null

  return (
    <div className="experience-organization-logo">

      {logoUrl && failedUrl !== logoUrl ? (

        <img
          src={logoUrl}

          alt={`${experience.organization} logo`}

          width="64"

          height="64"

          loading="lazy"

          decoding="async"

          referrerPolicy="no-referrer"

          onError={() =>
            setFailedUrl(logoUrl)
          }
        />

      ) : (

        <span aria-hidden="true">

          {experience.initials}

        </span>

      )}

    </div>
  )
}

// ======================================
// RELATED PROJECT CARD
// ======================================

function RelatedProject({
  project,

  isApiExperience,
}) {

  return (
    <div className="experience-project">

      <div className="experience-project-icon">

        <FolderCode
          size={25}
          aria-hidden="true"
        />

      </div>

      <div className="experience-project-content">

        <span className="experience-small-label">

          {isApiExperience

            ? 'Related project'

            : 'Internship project'}

        </span>

        <h4>{project.title}</h4>

        {project.type && (

          <span className="experience-project-type">

            {project.type}

          </span>

        )}

        {project.description && (

          <p>{project.description}</p>

        )}

        {project.slug && (

          <Link

            to={`/projects/${project.slug}`}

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
  )
}

// ======================================
// EXPERIENCE CARD
// ======================================

function ExperienceCard({

  experience,

  defaultExpanded = false,

}) {

  const cardRef = useRef(null)

  const panelRef = useRef(null)

  const contentRef = useRef(null)

  const [
    expanded,
    setExpanded,
  ] = useState(defaultExpanded)

  const panelId = useId()

  const buttonId = useId()

  const isApiExperience =
    experience.source === 'api'

  const hasDetails = [

    experience.responsibilities,

    experience.achievements,

    experience.milestones,

    experience.skills,

    experience.learningOutcomes,

    experience.plannedTechnologies,

  ].some((items) =>
    Array.isArray(items)
    && items.length > 0
  )

  // ====================================
  // ORIGINAL EXPAND/COLLAPSE ANIMATION
  // ====================================

  useGSAP(() => {

    const panel = panelRef.current

    const content = contentRef.current

    if (!panel || !content) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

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

    dependencies: [
      expanded,
      hasDetails,
    ],

    revertOnUpdate: false,
  })

  // ====================================
  // CARD DATA
  // ====================================

  const duration =
    formatExperiencePeriod(experience)

  const technologies =
    experience.technologies || []

  const projects =
    isApiExperience

      ? experience.relatedProjects || []

      : experience.project

        ? [experience.project]

        : []

  return (
    <article

      ref={cardRef}

      className={`experience-card ${
        expanded ? 'is-expanded' : ''
      }`}
    >

      <div className="experience-card-summary">

        {/* Organization */}

        <div className="experience-card-header">

          <OrganizationLogo
            experience={experience}
          />

          <div className="experience-role-info">

            <h3>{experience.role}</h3>

            <p>

              {experience.companyWebsite ? (

                <a

                  href={experience.companyWebsite}

                  target="_blank"

                  rel="noopener noreferrer"

                  className="experience-company-link"
                >

                  {experience.organization}

                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                  />

                </a>

              ) : (

                experience.organization

              )}

            </p>

          </div>

          <ExperienceStatus
            status={experience.status}
          />

        </div>

        {/* Employment metadata */}

        <div className="experience-meta">

          <span>

            <CalendarDays
              size={16}
              aria-hidden="true"
            />

            {duration}

          </span>

          {experience.employmentType && (

            <span>

              <BriefcaseBusiness
                size={16}
                aria-hidden="true"
              />

              {experience.employmentType}

            </span>

          )}

          {experience.location && (

            <span>

              <MapPin
                size={16}
                aria-hidden="true"
              />

              {experience.location}

            </span>

          )}

          {experience.workMode && (

            <span>

              <Monitor
                size={16}
                aria-hidden="true"
              />

              {experience.workMode}

            </span>

          )}

        </div>

        {/* Internship program */}

        {experience.program && (

          <p className="experience-program">

            {experience.program}

          </p>

        )}

        {/* Description */}

        {experience.description && (

          <p className="experience-description">

            {experience.description}

          </p>

        )}

        {/* Related projects */}

        {projects.map((project) => (

          <RelatedProject

            key={
              project.id
              || project.slug
              || project.title
            }

            project={project}

            isApiExperience={isApiExperience}
          />

        ))}

        {/* Technologies */}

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

        {/* Expand button */}

        {hasDetails && (

          <button

            id={buttonId}

            type="button"

            className="experience-expand-button"

            aria-expanded={expanded}

            aria-controls={panelId}

            onClick={() =>
              setExpanded(
                (previous) => !previous
              )
            }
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

        )}

      </div>

      {/* Expandable content */}

      {hasDetails && (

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

      )}

    </article>
  )
}

export default ExperienceCard