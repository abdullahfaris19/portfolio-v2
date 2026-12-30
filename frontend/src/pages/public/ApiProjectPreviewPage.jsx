import {
  Link,
  useParams,
} from 'react-router-dom'

import {
  ArrowLeft,
  FolderCode,
  FolderSearch,
} from 'lucide-react'

import useProjectPublicContent from '../../hooks/useProjectPublicContent'

import ProjectContentFeedback from '../../components/projects/ProjectContentFeedback'

function ApiProjectPreviewPage() {
  const { slug } = useParams()

  const {
    data,
    loading,
    error,
    reload,
  } = useProjectPublicContent(
    'project',
    { slug }
  )

  const project = data?.project ?? data

  const notFound =
    error?.status === 404 ||
    error?.statusCode === 404 ||
    error?.code === 'not-found' ||
    error?.kind === 'not-found'

  if (loading || (error && !notFound)) {
    return (
      <section className="site-container case-unavailable">
        <ProjectContentFeedback
          loading={loading}
          error={error}
          onRetry={reload}
        />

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
      </section>
    )
  }

  if (notFound || !project?.title) {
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
      </section>
    )
  }

  return (
    <section className="site-container case-unavailable">
      <FolderCode
        size={52}
        aria-hidden="true"
      />

      <h1>{project.title}</h1>

      <p>
        {
          project.description ||
          project.shortDescription
        }
      </p>

      <p>
        A detailed case study will be added soon.
      </p>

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
    </section>
  )
}

export default ApiProjectPreviewPage