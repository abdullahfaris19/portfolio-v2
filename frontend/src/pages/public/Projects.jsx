
import { useRef } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import { projects } from '../../data/projects'

import useProjectFilters from '../../hooks/useProjectFilters'

import ProjectsHeader from '../../components/projects/ProjectsHeader'

import ProjectFilters from '../../components/projects/ProjectFilters'

import ProjectResults from '../../components/projects/ProjectResults'

import ProjectGallery from '../../components/projects/ProjectGallery'

gsap.registerPlugin(useGSAP)

function Projects() {
  const pageRef = useRef(null)

  const {
    filters,
    categories,
    technologies,
    filteredProjects,
    activeFilterCount,
    hasCustomSettings,
    updateFilter,
    resetFilters,
  } = useProjectFilters(projects)

  const featuredCount = projects.filter(
    (project) => project.featured
  ).length

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const timeline = gsap.timeline({
            defaults: {
              ease: 'power3.out',
            },
          })

          timeline.from(
            '.projects-title-line',
            {
              yPercent: 110,
              duration: 0.85,
              stagger: 0.12,

              clearProps: 'transform',
            }
          )

          timeline.from(
            '.projects-header-reveal',
            {
              y: 20,
              opacity: 0,

              duration: 0.65,
              stagger: 0.08,

              clearProps:
                'transform,opacity',
            },
            '-=0.55'
          )

          timeline.from(
            '.project-filters-panel',
            {
              y: 25,
              opacity: 0,

              duration: 0.7,

              clearProps:
                'transform,opacity',
            },
            '-=0.35'
          )
        }
      )

      return () => media.revert()
    },
    {
      scope: pageRef,
    }
  )

  return (
    <div
      ref={pageRef}
      className="projects-page"
    >

      <div
        className="projects-page-background"
        aria-hidden="true"
      />

      <div className="site-container projects-page-container">

        <ProjectsHeader
          totalProjects={projects.length}
          featuredCount={featuredCount}
          technologyCount={technologies.length}
        />

        <ProjectFilters
          filters={filters}
          categories={categories}
          technologies={technologies}
          activeFilterCount={activeFilterCount}
          hasCustomSettings={hasCustomSettings}
          updateFilter={updateFilter}
          resetFilters={resetFilters}
        />

        <ProjectResults
          resultCount={filteredProjects.length}
          totalCount={projects.length}
          filters={filters}
          updateFilter={updateFilter}
        />

        <ProjectGallery
          projects={filteredProjects}
          totalCount={projects.length}
          view={filters.view}
          onReset={resetFilters}
        />

        <div className="projects-page-footer">

          <span
            className="projects-footer-dot"
            aria-hidden="true"
          />

          <p>
            Always learning, building and
            exploring new technologies.
          </p>

        </div>

      </div>

    </div>
  )
}

export default Projects
