
import {
  SearchX,
  RotateCcw,
  FolderOpen,
} from 'lucide-react'

function ProjectsEmptyState({
  onReset,
  totalCount,
}) {
  const hasProjects = totalCount > 0

  const Icon = hasProjects
    ? SearchX
    : FolderOpen

  return (
    <div className="projects-empty-state">

      <div
        className="projects-empty-icon"
        aria-hidden="true"
      >

        <Icon
          size={44}
          strokeWidth={1.4}
        />

      </div>

      <p className="projects-empty-label">
        {hasProjects
          ? 'No matching results'
          : 'Portfolio collection'}
      </p>

      <h2>
        {hasProjects
          ? 'No projects found'
          : 'Projects coming soon'}
      </h2>

      <p className="projects-empty-description">

        {hasProjects
          ? 'Try a different search term or change your filters to discover more projects.'
          : 'New development projects will appear here as they become available.'}

      </p>

      {hasProjects && (

        <button
          type="button"
          className="projects-empty-reset"
          onClick={onReset}
        >

          <RotateCcw
            size={17}
            aria-hidden="true"
          />

          Reset filters

        </button>

      )}

    </div>
  )
}

export default ProjectsEmptyState
