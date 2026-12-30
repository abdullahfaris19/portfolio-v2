import { useMemo } from 'react'

import {
  Link,
  useParams,
} from 'react-router-dom'

import {
  ArrowLeft,
  FolderSearch,
} from 'lucide-react'

import {
  CaseStudyPage,
} from './ProjectDetails'

import {
  caseStudySections,
} from '../../data/caseStudies'

import {
  adaptProjectCards,
} from '../../utils/projectCatalog'

import {
  adaptDynamicCaseStudy,
  getCaseStudyNeighbours,
  isCaseStudySlug,
} from '../../utils/caseStudyAdapter'

import useProjectPublicContent from '../../hooks/useProjectPublicContent'

import ProjectContentFeedback from '../../components/projects/ProjectContentFeedback'

// ========================================
// SECTION LABELS
// ========================================

const SECTION_LABELS = {
  overview: 'Overview',
  problem: 'Problem',
  solution: 'Solution',
  features: 'Features',
  architecture: 'Architecture',
  gallery: 'Screenshots',
  technology: 'Technology stack',
  timeline: 'Development timeline',
  challenges: 'Challenges',
  learning: 'Learning outcomes',
}

// ========================================
// BACK LINK
// ========================================

function BackToProjects() {
  return (
    <Link
      to="/projects"
      className="case-button case-button-primary"
    >
      <ArrowLeft
        size={17}
        aria-hidden="true"
      />

      Back to Projects
    </Link>
  )
}

// ========================================
// NOT FOUND
// ========================================

function ProjectNotAvailable() {
  return (
    <section className="site-container case-unavailable">

      <FolderSearch
        size={52}
        aria-hidden="true"
      />

      <h1>Project not available</h1>

      <p>
        This project does not exist or
        is not currently published.
      </p>

      <BackToProjects />

    </section>
  )
}

// ========================================
// LOADING AND ERROR
// ========================================

function ProjectRequestState({
  loading,
  error,
  reload,
}) {
  return (
    <section className="site-container case-unavailable">

      <ProjectContentFeedback
        loading={loading}
        error={error}
        onRetry={reload}
      />

      <BackToProjects />

    </section>
  )
}

// ========================================
// API CASE STUDY
// ========================================

function ApiProjectDetailContent({ slug }) {
  const {
    data,
    loading,
    error,
    reload,
  } = useProjectPublicContent(
    'project',
    { slug }
  )

  // Reuse the cached published catalogue
  // for previous and next project navigation.

  const catalogue = useProjectPublicContent(
    'projectCatalog'
  )

  const record = data?.project ?? data

  const content = useMemo(() => {
    if (
      !record ||
      record.slug !== slug ||
      !record.title
    ) {
      return null
    }

    const [project] = adaptProjectCards([
      record,
    ])

    if (!project) {
      return null
    }

    const adapted = adaptDynamicCaseStudy(
      record,
      project.category
    )

    if (!adapted) {
      return null
    }

    const sections =
      adapted.sectionIds.map((id) => {
        return (
          caseStudySections.find(
            (section) => section.id === id
          ) || {
            id,
            label: SECTION_LABELS[id],
          }
        )
      })

    return {
      project,

      study: adapted.study,

      sections,
    }
  }, [record, slug])

  const neighbours = useMemo(
    () =>
      getCaseStudyNeighbours(
        catalogue.loading || catalogue.error
          ? []
          : catalogue.data?.items,

        slug
      ),
    [
      catalogue.data,
      catalogue.loading,
      catalogue.error,
      slug,
    ]
  )

  const notFound =
    error?.status === 404 ||
    error?.statusCode === 404 ||
    error?.code === 'not-found' ||
    error?.kind === 'not-found' ||
    error?.type === 'not-found'

  if (loading) {
    return (
      <ProjectRequestState
        loading
        reload={reload}
      />
    )
  }

  if (notFound) {
    return <ProjectNotAvailable />
  }

  if (error) {
    return (
      <ProjectRequestState
        error={error}
        reload={reload}
      />
    )
  }

  if (!content) {
    return <ProjectNotAvailable />
  }

  return (
    <CaseStudyPage
      key={slug}

      project={content.project}
      study={content.study}
      sections={content.sections}

      index={neighbours.index}
      previous={neighbours.previous}
      next={neighbours.next}
    />
  )
}

// ========================================
// ROUTE ENTRY POINT
// ========================================

function ApiProjectPreviewPage() {
  const { slug } = useParams()

  if (!isCaseStudySlug(slug)) {
    return <ProjectNotAvailable />
  }

  return (
    <ApiProjectDetailContent
      key={slug}
      slug={slug}
    />
  )
}

export default ApiProjectPreviewPage