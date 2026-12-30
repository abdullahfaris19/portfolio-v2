
import { useRef } from 'react'

import { Link } from 'react-router-dom'

import {
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react'

import { FaGithub } from 'react-icons/fa'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import ProjectPreview from './ProjectPreview'
import ProjectStatus from './ProjectStatus'

gsap.registerPlugin(useGSAP)

function getSafeExternalUrl(value) {
  if (!value) return null

  try {
    const url = new URL(value)

    if (
      url.protocol === 'https:' ||
      url.protocol === 'http:'
    ) {
      return url.href
    }
  } catch {
    return null
  }

  return null
}

function ProjectCard({
  project,
  index = 0,
  featured = false,
}) {
  const cardRef = useRef(null)
  const surfaceRef = useRef(null)
  const motionRef = useRef(null)

  const isLarge =
    featured &&
    project.featuredSize === 'large'

  const githubUrl =
    getSafeExternalUrl(project.githubUrl)

  const liveUrl =
    getSafeExternalUrl(project.liveUrl)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
        () => {
          motionRef.current = {
            rotateX: gsap.quickTo(
              surfaceRef.current,
              'rotationX',
              {
                duration: 0.55,
                ease: 'power3.out',
              }
            ),

            rotateY: gsap.quickTo(
              surfaceRef.current,
              'rotationY',
              {
                duration: 0.55,
                ease: 'power3.out',
              }
            ),
          }

          return () => {
            motionRef.current = null
          }
        }
      )

      return () => media.revert()
    },
    {
      scope: cardRef,
    }
  )

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return

    if (!motionRef.current) return

    const card = cardRef.current

    if (!card) return

    const bounds =
      card.getBoundingClientRect()

    const x =
      event.clientX - bounds.left

    const y =
      event.clientY - bounds.top

    const normalizedX =
      x / bounds.width - 0.5

    const normalizedY =
      y / bounds.height - 0.5

    card.style.setProperty(
      '--project-pointer-x',
      `${x}px`
    )

    card.style.setProperty(
      '--project-pointer-y',
      `${y}px`
    )

    motionRef.current.rotateX(
      normalizedY * -5
    )

    motionRef.current.rotateY(
      normalizedX * 5
    )
  }

  const handlePointerLeave = () => {
    motionRef.current?.rotateX(0)
    motionRef.current?.rotateY(0)
  }

  return (
    <article
      ref={cardRef}
      className={`project-card ${
        isLarge ? 'project-card-large' : ''
      }`}

      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}

      style={{
        '--project-accent':
          project.accent ||
          'var(--color-accent)',
      }}
    >

      <div
        ref={surfaceRef}
        className="project-card-surface"
      >

        <div
          className="project-card-spotlight"
          aria-hidden="true"
        />

        <ProjectPreview project={project} />

        <div className="project-card-content">

          <div className="project-card-meta">

            <span className="project-card-category">

              {String(index + 1).padStart(2, '0')}

              {' / '}

              {project.type || project.category}

            </span>

            <ProjectStatus
              status={project.status}
            />

          </div>

          <h3 className="project-card-title">
            {project.title}
          </h3>

          <p className="project-card-description">
            {project.description}
          </p>

          <div
            className="project-technology-list"
            aria-label="Technologies used"
          >

            {project.technologies.map(
              (technology) => (

                <span
                  key={technology}
                  className="project-technology-tag"
                >
                  {technology}
                </span>

              )
            )}

          </div>

          <div className="project-card-actions">

            <Link
              to={`/projects/${project.slug}`}
              className="project-case-study-link"
              aria-label={`${
  project.source === 'api'
    ? 'View project'
    : 'Explore case study'
}: ${project.title}`}
            >

              Explore case study

              <ArrowUpRight
                size={18}
                aria-hidden="true"
              />

            </Link>

            {(githubUrl || liveUrl) && (

              <div className="project-external-links">

                {githubUrl && (

                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-external-button"
                    aria-label={`View ${project.title} source code`}
                    title="View source code"
                  >

                    <FaGithub
                      size={19}
                      aria-hidden="true"
                    />

                  </a>

                )}

                {liveUrl && (

                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-external-button"
                    aria-label={`Open ${project.title} live demo`}
                    title="Open live demo"
                  >

                    <ExternalLink
                      size={18}
                      aria-hidden="true"
                    />

                  </a>

                )}

              </div>

            )}

          </div>

        </div>

      </div>

    </article>
  )
}

export default ProjectCard
