
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  DEFAULT_PROJECT_FILTERS,
  PROJECT_SORT_OPTIONS,
  getProjectCategories,
  getProjectTechnologies,
  filterProjects,
} from '../utils/projectFilters'

const PARAM_KEYS = {
  search: 'q',
  category: 'category',
  technology: 'tech',
  sort: 'sort',
  view: 'view',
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

  const viewParam =
    searchParams.get('view')

  const filters = {
    search:
      (searchParams.get('q') || '').slice(0, 150),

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
      viewParam === 'list'
        ? 'list'
        : 'grid',
  }

  const updateFilter = (name, value) => {
    if (!(name in PARAM_KEYS)) return

    const nextParams =
      new URLSearchParams(searchParams)

    const paramKey = PARAM_KEYS[name]

    if (
      value === DEFAULT_PROJECT_FILTERS[name] ||
      value === ''
    ) {
      nextParams.delete(paramKey)
    } else {
      nextParams.set(paramKey, value)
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

  const resetFilters = () => {
    const nextParams =
      new URLSearchParams(searchParams)

    Object.values(PARAM_KEYS).forEach(
      (key) => nextParams.delete(key)
    )

    setSearchParams(nextParams, {
      preventScrollReset: true,
    })
  }

  const filteredProjects = filterProjects(
    projects,
    filters
  )

  const activeFilterCount = [
    filters.search.trim() !== '',
    filters.category !== 'all',
    filters.technology !== 'all',
  ].filter(Boolean).length

  const hasCustomSettings =
    activeFilterCount > 0 ||
    filters.sort !== 'featured' ||
    filters.view !== 'grid'

  return {
    filters,
    categories,
    technologies,
    filteredProjects,
    activeFilterCount,
    hasCustomSettings,
    updateFilter,
    resetFilters,
  }
}

export default useProjectFilters
