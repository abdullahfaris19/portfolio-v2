import {
  useMemo,
  useRef,
} from 'react'

import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

import SectionHeading from '../ui/SectionHeading'

import ProjectCard from './ProjectCard'
import ProjectContentFeedback from './ProjectContentFeedback'

import {
  getFeaturedProjects,
} from '../../data/projects'

import {
  USE_API_PROJECTS,
} from '../../config/projectContent'

import {
  adaptProjectCards,
} from '../../utils/projectCatalog'

import useProjectPublicContent from '../../hooks/useProjectPublicContent'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

function FeaturedProjectsSection({
  featuredProjects,
  loading = false,
  error = null,
  reload,
}) {
  const sectionRef = useRef(null)

  const animationKey = featuredProjects
    .map((project) => project.id)
    .join('|')

  const isError = Boolean(error)

  useGSAP(
    () => {
      if (!sectionRef.current) return

      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          gsap.from(
            '.featured-projects-intro',
            {
              y: 35,
              opacity: 0,

              duration: 0.85,
              ease: 'power3.out',

              clearProps: 'transform,opacity',

              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 85%',
                once: true,
              },
            }
          )

          const cards =
            sectionRef.current.querySelectorAll(
              '.project-card'
            )

          cards.forEach((card) => {
            gsap.fromTo(
              card,
              {
                y: 45,
                opacity: 0,
                scale: 0.97,
              },
              {
                y: 0,
                opacity: 1,
                scale: 1,

                duration: 0.8,
                ease: 'power3.out',

                clearProps: 'transform,opacity',

                scrollTrigger: {
                  trigger: card,
                  start: 'top 92%',
                  once: true,
                },
              }
            )
          })

          const footer =
            sectionRef.current.querySelector(
              '.featured-projects-footer'
            )

          if (footer) {
            gsap.from(footer, {
              y: 20,
              opacity: 0,

              duration: 0.65,
              ease: 'power2.out',

              clearProps: 'transform,opacity',

              scrollTrigger: {
                trigger: footer,
                start: 'top 95%',
                once: true,
              },
            })
          }
        }
      )

      return () => media.revert()
    },
    {
      scope: sectionRef,

      dependencies: [
        animationKey,
        loading,
        isError,
      ],

      revertOnUpdate: true,
    }
  )

  return (
    <section
      ref={sectionRef}
      id="featured-projects"
      className="featured-projects-section section-padding"
      aria-label="Featured projects"
    >
      <div
        className="featured-projects-glow"
        aria-hidden="true"
      />

      <div className="site-container featured-projects-container">
        <div className="featured-projects-intro">
          <SectionHeading
            label="03 / Selected Work"
            title="Featured"
            highlight="projects."
            description="A collection of digital experiences built with creativity, precision and modern technologies."
          />
        </div>

        <div className="featured-projects-grid">
          {loading || error || !featuredProjects.length ? (
            <ProjectContentFeedback
              loading={loading}
              error={error}
              onRetry={reload}
              emptyMessage="No featured projects yet."
            />
          ) : (
            featuredProjects.map(
              (project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  featured
                />
              )
            )
          )}
        </div>

        <div className="featured-projects-footer">
          <p>
            Explore more of my development work.
          </p>

          <Link
            to="/projects"
            className="view-all-projects-button"
          >
            View All Projects

            <ArrowUpRight
              size={19}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}

function ApiFeaturedProjects() {
  const {
    data,
    loading,
    error,
    reload,
  } = useProjectPublicContent(
    'featuredProjects',
    { limit: 6 }
  )

  const featuredProjects = useMemo(
    () =>
      adaptProjectCards(
        data?.items ?? data,
        { featuredLayout: true }
      ),
    [data]
  )

  return (
    <FeaturedProjectsSection
      featuredProjects={featuredProjects}
      loading={loading}
      error={error}
      reload={reload}
    />
  )
}

function FeaturedProjects() {
  if (USE_API_PROJECTS) {
    return <ApiFeaturedProjects />
  }

  return (
    <FeaturedProjectsSection
      featuredProjects={getFeaturedProjects()}
    />
  )
}

export default FeaturedProjects