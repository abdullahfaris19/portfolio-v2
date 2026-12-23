
import {
  technologyCategories,
} from '../../data/technologies'

function TechnologyFilters({
  activeCategory,
  onCategoryChange,
}) {
  return (
    <div
      className="technology-filters"
      role="group"
      aria-label="Filter technologies"
    >

      {technologyCategories.map(
        (category) => (

          <button
            key={category.id}
            type="button"

            aria-pressed={
              activeCategory === category.id
            }

            onClick={() =>
              onCategoryChange(category.id)
            }

            className={`technology-filter ${
              activeCategory === category.id
                ? 'is-active'
                : ''
            }`}
          >

            {category.label}

          </button>

        )
      )}

    </div>
  )
}

export default TechnologyFilters
