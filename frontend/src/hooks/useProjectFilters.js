import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  DEFAULT_PROJECT_FILTERS,
  PROJECT_SORT_OPTIONS,
  getProjectCategories,
  getProjectTechnologies,
  filterProjects,
} from '../utils/projectFilters'

import {
  paginateProjects,
} from '../utils/projectCatalog'

const PARAM_KEYS = {
  search: 'q',
  category: 'category',
  technology: 'tech',
  sort: 'sort',
  view: 'view',
  page: 'page',
}

function useProjectFilters(projects) {
  const [searchParams, setSearchParams] =
    useSearchParams()

  const categories = useMemo(
    () => getProjectCategories(projects),
    [projects]
  )

  const technologies = useMemo(
    () => getProjectTechnologies(projects),
    [projects]
  )

  const categoryParam =
    searchParams.get('category')

  const technologyParam =
    searchParams.get('tech')

  const sortParam =
    searchParams.get('sort')

  const filters = {
    search:
      (searchParams.get('q') || '').slice(
        0,
        150
      ),

    category:
      categories.includes(categoryParam)
        ? categoryParam
        : 'all',

    technology:
      technologies.includes(technologyParam)
        ? technologyParam
        : 'all',

    sort:
      PROJECT_SORT_OPTIONS.some(
        (option) => option.value === sortParam
      )
        ? sortParam
        : 'featured',

    view:
      searchParams.get('view') === 'list'
        ? 'list'
        : 'grid',
  }

  const filteredProjects = filterProjects(
    projects,
    filters
  )

  const pagination = paginateProjects(
    filteredProjects,
    searchParams.get('page')
  )

  const updateFilter = (name, value) => {
    if (!Object.hasOwn(PARAM_KEYS, name)) {
      return
    }

    const nextParams = new URLSearchParams(
      searchParams
    )

    const paramKey = PARAM_KEYS[name]

    if (
      value === DEFAULT_PROJECT_FILTERS[name] ||
      value === '' ||
      (name === 'page' && Number(value) === 1)
    ) {
      nextParams.delete(paramKey)
    } else {
      nextParams.set(paramKey, String(value))
    }

    // A new search, filter or sort starts at page 1.
    // Changing the layout preserves the current page.
    if (
      ['search', 'category', 'technology', 'sort']
        .includes(name)
    ) {
      nextParams.delete('page')
    }

    if (
      nextParams.toString() ===
      searchParams.toString()
    ) {
      return
    }

    setSearchParams(nextParams, {
      replace: name === 'search',
      preventScrollReset: true,
    })
  }

  const updatePage = (page) => {
    if (
      Number.isInteger(page) &&
      page >= 1 &&
      page <= pagination.pageCount
    ) {
      updateFilter('page', page)
    }
  }

  const resetFilters = () => {
    const nextParams = new URLSearchParams(
      searchParams
    )

    Object.values(PARAM_KEYS).forEach(
      (key) => nextParams.delete(key)
    )

    setSearchParams(nextParams, {
      preventScrollReset: true,
    })
  }

  const activeFilterCount = [
    filters.search.trim() !== '',
    filters.category !== 'all',
    filters.technology !== 'all',
  ].filter(Boolean).length

  const hasCustomSettings =
    activeFilterCount > 0 ||
    filters.sort !== 'featured' ||
    filters.view !== 'grid' ||
    searchParams.has('page')

  return {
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
  }
}

export default useProjectFilters