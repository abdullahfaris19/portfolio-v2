
import {
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
} from 'lucide-react'

import {
  PROJECT_SORT_OPTIONS,
} from '../../utils/projectFilters'

function ProjectFilters({
  filters,
  categories,
  technologies,
  activeFilterCount,
  hasCustomSettings,
  updateFilter,
  resetFilters,
}) {
  return (
    <section
      className="project-filters-panel"
      aria-label="Project filters"
    >

      <div className="project-filters-heading">

        <div className="project-filters-title">

          <SlidersHorizontal
            size={19}
            aria-hidden="true"
          />

          <h2>Filter projects</h2>

          {activeFilterCount > 0 && (
            <span className="project-filter-count">
              {activeFilterCount}
            </span>
          )}

        </div>

        <button
          type="button"
          className="project-reset-button"
          onClick={resetFilters}
          disabled={!hasCustomSettings}
        >

          <RotateCcw
            size={15}
            aria-hidden="true"
          />

          Reset filters

        </button>

      </div>

      {/* Search */}

      <div className="project-search-field">

        <label
          htmlFor="project-search"
          className="project-filter-label"
        >
          Search projects
        </label>

        <div className="project-search-wrapper">

          <Search
            size={20}
            className="project-search-icon"
            aria-hidden="true"
          />

          <input
            id="project-search"
            type="search"
            value={filters.search}
            maxLength={150}
            placeholder="Search by name, technology..."
            autoComplete="off"
            onChange={(event) =>
              updateFilter(
                'search',
                event.target.value
              )
            }
          />

          {filters.search && (

            <button
              type="button"
              className="project-clear-search"
              aria-label="Clear project search"
              onClick={() =>
                updateFilter('search', '')
              }
            >

              <X
                size={17}
                aria-hidden="true"
              />

            </button>

          )}

        </div>

      </div>

      {/* Category filters */}

      <div className="project-category-field">

        <p
          id="project-category-label"
          className="project-filter-label"
        >
          Category
        </p>

        <div
          className="project-category-buttons"
          role="group"
          aria-labelledby="project-category-label"
        >

          <button
            type="button"
            aria-pressed={
              filters.category === 'all'
            }
            className={`project-filter-button ${
              filters.category === 'all'
                ? 'is-active'
                : ''
            }`}
            onClick={() =>
              updateFilter('category', 'all')
            }
          >
            All Projects
          </button>

          {categories.map((category) => (

            <button
              key={category}
              type="button"
              aria-pressed={
                filters.category === category
              }
              className={`project-filter-button ${
                filters.category === category
                  ? 'is-active'
                  : ''
              }`}
              onClick={() =>
                updateFilter(
                  'category',
                  category
                )
              }
            >
              {category}
            </button>

          ))}

        </div>

      </div>

      {/* Technology and sorting */}

      <div className="project-select-grid">

        <div className="project-select-field">

          <label
            htmlFor="project-technology"
            className="project-filter-label"
          >
            Technology
          </label>

          <div className="project-select-wrapper">

            <select
              id="project-technology"
              value={filters.technology}
              onChange={(event) =>
                updateFilter(
                  'technology',
                  event.target.value
                )
              }
            >

              <option value="all">
                All technologies
              </option>

              {technologies.map(
                (technology) => (

                  <option
                    key={technology}
                    value={technology}
                  >
                    {technology}
                  </option>

                )
              )}

            </select>

            <ChevronDown
              size={17}
              aria-hidden="true"
            />

          </div>

        </div>

        <div className="project-select-field">

          <label
            htmlFor="project-sort"
            className="project-filter-label"
          >
            Sort by
          </label>

          <div className="project-select-wrapper">

            <select
              id="project-sort"
              value={filters.sort}
              onChange={(event) =>
                updateFilter(
                  'sort',
                  event.target.value
                )
              }
            >

              {PROJECT_SORT_OPTIONS.map(
                (option) => (

                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>

                )
              )}

            </select>

            <ChevronDown
              size={17}
              aria-hidden="true"
            />

          </div>

        </div>

      </div>

    </section>
  )
}

export default ProjectFilters
