
import {
  LayoutGrid,
  List,
  X,
} from 'lucide-react'

function ProjectResults({
  resultCount,
  totalCount,
  filters,
  updateFilter,
}) {
  const activeFilters = []

  if (filters.search.trim()) {
    activeFilters.push({
      name: 'search',
      label: `Search: ${filters.search}`,
      resetValue: '',
    })
  }

  if (filters.category !== 'all') {
    activeFilters.push({
      name: 'category',
      label: filters.category,
      resetValue: 'all',
    })
  }

  if (filters.technology !== 'all') {
    activeFilters.push({
      name: 'technology',
      label: filters.technology,
      resetValue: 'all',
    })
  }

  return (
    <div className="project-results-section">

      <div className="project-results-toolbar">

        <p
          className="project-results-count"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >

          Showing

          <strong> {resultCount} </strong>

          of {totalCount}

          {' '}

          {totalCount === 1
            ? 'project'
            : 'projects'}

        </p>

        <div
          className="project-view-switcher"
          role="group"
          aria-label="Project layout"
        >

          <button
            type="button"
            title="Grid view"
            aria-label="Grid view"
            aria-pressed={
              filters.view === 'grid'
            }
            className={`project-view-button ${
              filters.view === 'grid'
                ? 'is-active'
                : ''
            }`}
            onClick={() =>
              updateFilter('view', 'grid')
            }
          >

            <LayoutGrid
              size={19}
              aria-hidden="true"
            />

          </button>

          <button
            type="button"
            title="List view"
            aria-label="List view"
            aria-pressed={
              filters.view === 'list'
            }
            className={`project-view-button ${
              filters.view === 'list'
                ? 'is-active'
                : ''
            }`}
            onClick={() =>
              updateFilter('view', 'list')
            }
          >

            <List
              size={20}
              aria-hidden="true"
            />

          </button>

        </div>

      </div>

      {activeFilters.length > 0 && (

        <div
          className="project-active-filters"
          aria-label="Active filters"
        >

          {activeFilters.map((filter) => (

            <button
              key={filter.name}
              type="button"
              className="project-active-filter"
              aria-label={`Remove ${filter.label}`}
              onClick={() =>
                updateFilter(
                  filter.name,
                  filter.resetValue
                )
              }
            >

              <span>{filter.label}</span>

              <X
                size={13}
                aria-hidden="true"
              />

            </button>

          ))}

        </div>

      )}

    </div>
  )
}

export default ProjectResults
