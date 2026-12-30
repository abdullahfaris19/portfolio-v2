
import { useRef } from 'react'

import {
  Link,
  useParams,
} from 'react-router-dom'

import {
  FolderSearch,
  ArrowLeft,
} from 'lucide-react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import {
  ScrollTrigger,
} from 'gsap/ScrollTrigger'

import { projects } from '../../data/projects'

import {
  getCaseStudy,
} from '../../data/caseStudies'

import useReadingProgress from '../../hooks/useReadingProgress'

import CaseStudyHero from '../../components/case-study/CaseStudyHero'

import CaseStudyNavigation from '../../components/case-study/CaseStudyNavigation'

import CaseStudyOverview from '../../components/case-study/CaseStudyOverview'

import CaseStudyFeatures from '../../components/case-study/CaseStudyFeatures'

import CaseStudyArchitecture from '../../components/case-study/CaseStudyArchitecture'

import CaseStudyGallery from '../../components/case-study/CaseStudyGallery'

import CaseStudyTechStack from '../../components/case-study/CaseStudyTechStack'

import CaseStudyTimeline from '../../components/case-study/CaseStudyTimeline'

import CaseStudyChallenges from '../../components/case-study/CaseStudyChallenges'

import CaseStudyLearning from '../../components/case-study/CaseStudyLearning'

import CaseStudyPagination from '../../components/case-study/CaseStudyPagination'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

export function CaseStudyPage({
  project,
  study,
  index,
  previous,
  next,
  sections,
}) {
  const pageRef = useRef(null)

  const progress = useReadingProgress(pageRef)

  const visibleSectionIds = sections?.map(
    (section) => section.id
  )

  const sectionKey =
    visibleSectionIds?.join('|') || 'static'

  const showSection = (id) =>
    !visibleSectionIds ||
    visibleSectionIds.includes(id)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          // Hero entrance animation

          gsap.fromTo(
            '.case-hero-reveal',
            {
              y: 25,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,

              duration: 0.75,
              stagger: 0.085,

              ease: 'power3.out',

              clearProps: 'transform,opacity',
            }
          )

          // Scroll-triggered section animations

          const elements =
            pageRef.current.querySelectorAll(
              '.case-reveal'
            )

          elements.forEach((element) => {
            gsap.fromTo(
              element,
              {
                y: 28,
                opacity: 0,
              },
              {
                y: 0,
                opacity: 1,

                duration: 0.65,
                ease: 'power3.out',

                scrollTrigger: {
                  trigger: element,
                  start: 'top 92%',
                  once: true,
                },

                clearProps: 'transform,opacity',
              }
            )
          })

          ScrollTrigger.refresh()
        }
      )

      return () => media.revert()
    },
    {
      scope: pageRef,

      dependencies: [
        study,
        sectionKey,
      ],

      revertOnUpdate: true,
    }
  )

  return (
    <article
      ref={pageRef}
      className="case-study-page"

      data-content-source={
        project.source === 'api'
          ? 'api'
          : undefined
      }
    >
      <div
        className="case-reading-progress"
        aria-hidden="true"
      >
        <div
          style={{
            transform: `scaleX(${progress / 100})`,
          }}
        />
      </div>

      <div
        className="case-page-background"
        aria-hidden="true"
      />

      <div className="site-container case-page-container">

        <CaseStudyHero
          project={project}
          study={study}
          index={index}
        />

        <div className="case-content-layout">

          <CaseStudyNavigation
            progress={progress}
            sections={sections}
          />

          <div className="case-main-content">

            <CaseStudyOverview
              study={study}
              visibleSectionIds={visibleSectionIds}
            />

            {showSection('features') && (
              <CaseStudyFeatures
                features={study.features}
              />
            )}

            {showSection('architecture') && (
              <CaseStudyArchitecture
                architecture={study.architecture}
                status={study.architectureStatus}
              />
            )}

            {showSection('gallery') && (
              <CaseStudyGallery
                images={study.gallery}
              />
            )}

            {showSection('technology') && (
              <CaseStudyTechStack
                stack={study.stack}
              />
            )}

            {showSection('timeline') && (
              <CaseStudyTimeline
                timeline={study.timeline}
              />
            )}

            {showSection('challenges') && (
              <CaseStudyChallenges
                challenges={study.challenges}
              />
            )}

            {showSection('learning') && (
              <CaseStudyLearning
                learning={study.learning}
              />
            )}

          </div>

        </div>

        <CaseStudyPagination
          previous={previous}
          next={next}
        />

      </div>
    </article>
  )
}

function ProjectDetails() {
  const { slug } = useParams()

  const project = projects.find(
    (item) => item.slug === slug
  )

  const study = getCaseStudy(slug)

  // Invalid project URL

  if (!project) {
    return (
      <section className="site-container case-unavailable">

        <FolderSearch
          size={48}
          aria-hidden="true"
        />

        <h1>Project not found</h1>

        <p>
          The requested project could not be found.
        </p>

        <Link
          to="/projects"
          className="case-button case-button-primary"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Projects
        </Link>

      </section>
    )
  }

  // Future projects without case study content

  if (!study) {
    return (
      <section className="site-container case-unavailable">

        <FolderSearch
          size={48}
          aria-hidden="true"
        />

        <h1>{project.title}</h1>

        <p>
          {project.overview || project.description}
        </p>

        <p>
          A detailed case study will be added soon.
        </p>

        <Link
          to="/projects"
          className="case-button case-button-primary"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Projects
        </Link>

      </section>
    )
  }

  const availableProjects = projects.filter(
    (item) => getCaseStudy(item.slug)
  )

  const index = availableProjects.findIndex(
    (item) => item.slug === slug
  )

  const previous =
    availableProjects[index - 1] || null

  const next =
    availableProjects[index + 1] || null

  return (
    <CaseStudyPage
      key={slug}
      project={project}
      study={study}
      index={index}
      previous={previous}
      next={next}
    />
  )
}

export default ProjectDetails
