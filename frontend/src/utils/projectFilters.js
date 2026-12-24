
export const DEFAULT_PROJECT_FILTERS = {
  search: '',
  category: 'all',
  technology: 'all',
  sort: 'featured',
  view: 'grid',
}

export const PROJECT_SORT_OPTIONS = [
  {
    value: 'featured',
    label: 'Featured first',
  },
  {
    value: 'az',
    label: 'Name A–Z',
  },
  {
    value: 'za',
    label: 'Name Z–A',
  },
]

export function getProjectCategories(projects) {
  return [
    ...new Set(
      projects
        .map((project) => project.category)
        .filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b))
}

export function getProjectTechnologies(projects) {
  return [
    ...new Set(
      projects.flatMap(
        (project) => project.technologies || []
      )
    ),
  ].sort((a, b) => a.localeCompare(b))
}

export function filterProjects(projects, filters) {
  const searchTerms = filters.search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)

  const filteredProjects = projects.filter(
    (project) => {
      const searchableText = [
        project.title,
        project.description,
        project.overview,
        project.category,
        project.type,
        project.status,
        ...(project.technologies || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchTerms.every(
        (term) => searchableText.includes(term)
      )

      const matchesCategory =
        filters.category === 'all' ||
        project.category === filters.category

      const matchesTechnology =
        filters.technology === 'all' ||
        (project.technologies || []).includes(
          filters.technology
        )

      return (
        matchesSearch &&
        matchesCategory &&
        matchesTechnology
      )
    }
  )

  return filteredProjects.sort((a, b) => {
    if (filters.sort === 'az') {
      return a.title.localeCompare(b.title)
    }

    if (filters.sort === 'za') {
      return b.title.localeCompare(a.title)
    }

    return (
      Number(Boolean(b.featured)) -
        Number(Boolean(a.featured)) ||

      (a.featuredOrder ?? Infinity) -
        (b.featuredOrder ?? Infinity) ||

      a.title.localeCompare(b.title)
    )
  })
}
