import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import '../../styles/project-pagination.css'

function ProjectPagination({
  pagination,
  onPageChange,
}) {
  const {
    page,
    pageCount,
    first,
    last,
    total,
  } = pagination

  if (pageCount <= 1) {
    return null
  }

  return (
    <nav
      className="project-pagination"
      aria-label="Project pagination"
    >
      <p
        className="project-pagination-summary"
        role="status"
      >
        Showing {first}–{last} of {total} matching projects
      </p>

      <div className="project-pagination-controls">
        <button
          type="button"
          className="project-pagination-button"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft
            size={19}
            aria-hidden="true"
          />

          Previous
        </button>

        <span
          className="project-pagination-current"
          aria-live="polite"
        >
          Page {page} of {pageCount}
        </span>

        <button
          type="button"
          className="project-pagination-button"
          disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next

          <ChevronRight
            size={19}
            aria-hidden="true"
          />
        </button>
      </div>
    </nav>
  )
}

export default ProjectPagination