import {
  useMemo,
  useRef,
} from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import {
  projects as legacyProjects,
} from '../../data/projects'

import {
  USE_API_PROJECTS,
} from '../../config/projectContent'

import {
  adaptProjectCards,
} from '../../utils/projectCatalog'

import useProjectFilters from '../../hooks/useProjectFilters'
import useProjectPublicContent from '../../hooks/useProjectPublicContent'

import ProjectsHeader from '../../components/projects/ProjectsHeader'
import ProjectFilters from '../../components/projects/ProjectFilters'
import ProjectResults from '../../components/projects/ProjectResults'
import ProjectGallery from '../../components/projects/ProjectGallery'
import ProjectPagination from '../../components/projects/ProjectPagination'
import ProjectContentFeedback from '../../components/projects/ProjectContentFeedback'

gsap.registerPlugin(useGSAP)

function ProjectsPage({
  projects,
  loading = false,
  error = null,
  reload,
}) {
  const pageRef = useRef(null)

  const ready = !loading && !error

  const {
    filters,
    categories,
    technologies,
    filteredProjects,
    pagination,

    activeFilterCount,
    hasCustomSettings,

    updateFilter,
    updatePage,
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

              clearProps: 'transform,opacity',
            },
            '-=0.55'
          )

          if (ready) {
            timeline.from(
              '.project-filters-panel',
              {
                y: 25,
                opacity: 0,

                duration: 0.7,

                clearProps: 'transform,opacity',
              },
              '-=0.35'
            )
          }
        }
      )

      return () => media.revert()
    },
    {
      scope: pageRef,

      dependencies: [ready],

      revertOnUpdate: true,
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
          totalProjects={
            ready ? projects.length : null
          }
          featuredCount={
            ready ? featuredCount : null
          }
          technologyCount={
            ready ? technologies.length : null
          }
        />

        {ready ? (
          <>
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
              projects={pagination.items}
              totalCount={projects.length}

              offset={pagination.offset}
              view={filters.view}

              onReset={resetFilters}
            />

            <ProjectPagination
              pagination={pagination}
              onPageChange={updatePage}
            />
          </>
        ) : (
          <ProjectContentFeedback
            loading={loading}
            error={error}
            onRetry={reload}
          />
        )}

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

function ApiProjects() {
  const {
    data,
    loading,
    error,
    reload,
  } = useProjectPublicContent(
    'projectCatalog'
  )

  const projects = useMemo(
    () =>
      adaptProjectCards(data?.items),
    [data]
  )

  return (
    <ProjectsPage
      projects={projects}
      loading={loading}
      error={error}
      reload={reload}
    />
  )
}

function Projects() {
  if (USE_API_PROJECTS) {
    return <ApiProjects />
  }

  return (
    <ProjectsPage
      projects={legacyProjects}
    />
  )
}

export default Projects