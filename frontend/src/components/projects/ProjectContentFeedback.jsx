import {
  LoaderCircle,
  AlertCircle,
  FolderOpen,
} from 'lucide-react'

import '../../styles/project-pagination.css'

function ProjectContentFeedback({
  loading = false,
  error = null,
  onRetry,
  emptyMessage = 'No published projects yet.',
}) {
  if (loading) {
    return (
      <div
        className="project-content-feedback"
        role="status"
        aria-busy="true"
      >
        <LoaderCircle
          size={32}
          className="project-content-spinner"
          aria-hidden="true"
        />

        <h3>Loading projects</h3>

        <p>Retrieving the latest portfolio content.</p>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className="project-content-feedback"
        role="alert"
      >
        <AlertCircle
          size={32}
          aria-hidden="true"
        />

        <h3>Unable to load projects</h3>

        <p>
          Please check your connection and try again.
        </p>

        {onRetry && (
          <button
            type="button"
            className="project-pagination-button"
            onClick={() => onRetry()}
          >
            Try again
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      className="project-content-feedback"
      role="status"
    >
      <FolderOpen
        size={32}
        aria-hidden="true"
      />

      <h3>{emptyMessage}</h3>
    </div>
  )
}

export default ProjectContentFeedback