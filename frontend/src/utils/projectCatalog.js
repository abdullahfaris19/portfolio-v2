import {
  projects as legacyProjects,
} from '../data/projects.js'

const categories = {
  frontend: 'Frontend',
  'full-stack': 'Full Stack',
  backend: 'Backend',
  academic: 'Academic',
  other: 'Other',
}

const statuses = {
  planned: 'Planned',
  'in-progress': 'In Development',
  completed: 'Completed',
  maintained: 'Maintained',
}

function safeUrl(value) {
  if (typeof value !== 'string') return null

  try {
    const url = new URL(value)

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return null
    }

    return url.href
  } catch {
    return null
  }
}

export function adaptProjectCards(
  records,
  { featuredLayout = false } = {}
) {
  const cards = (
    Array.isArray(records) ? records : []
  ).map((record) => {
    const hint = legacyProjects.find(
      (project) => project.slug === record.slug
    )

    const media = [
      record.coverImage,
      ...(record.gallery || []),
    ].find((image) => safeUrl(image?.url))

        const migratedLegacyProject = Boolean(
      hint && record.caseStudy?.type
    )

    const category =
      migratedLegacyProject &&
      hint.category === 'E-commerce' &&
      record.category === 'frontend'

        ? hint.category

        : categories[record.category] || 'Other'

    const statusLabel =
      migratedLegacyProject &&
      hint.status === 'Prototype' &&
      record.status === 'in-progress'

        ? 'Prototype'

        : migratedLegacyProject &&
          hint.status === 'Academic Project' &&
          record.status === 'completed'

          ? 'Academic Project'

          : statuses[record.status] || 'Project'

    return {
      source: 'api',

      id: record.id || record._id || record.slug,

      slug: record.slug,

      title: record.title,

      description:
        record.shortDescription ||
        record.description ||
        '',

      overview:
        record.caseStudy?.overview ||
        record.description ||
        '',

      category,

      type: hint?.type || category,

      status: statusLabel,

      featured: record.featured === true,

      featuredOrder: record.displayOrder ?? 0,

      featuredSize:
        hint?.featuredSize || 'standard',

      technologies: [
        ...new Set(record.technologies || []),
      ],

      image: safeUrl(media?.url),

      imageAlt:
        media?.alt ||
        media?.altText ||
        `${record.title} preview`,

      imageWidth:
        Number.isInteger(media?.width) &&
        media.width > 0
          ? media.width
          : 1440,

      imageHeight:
        Number.isInteger(media?.height) &&
        media.height > 0
          ? media.height
          : 900,

      accent: hint?.accent || '#60A5FA',

      previewType:
        hint?.previewType || 'generic',

      githubUrl: safeUrl(record.links?.github),

      liveUrl: safeUrl(record.links?.liveDemo),
    }
  })

  if (
    featuredLayout &&
    cards.length &&
    !cards.some(
      (card) => card.featuredSize === 'large'
    )
  ) {
    cards[0] = {
      ...cards[0],
      featuredSize: 'large',
    }
  }

  return cards
}

export function resolveProjectImage(
  project,
  baseUrl = '/'
) {
  if (project.source === 'api') {
    return safeUrl(project.image)
  }

  const path =
    typeof project.image === 'string'
      ? project.image.replace(/^\/+/, '')
      : ''

  if (
    !/^images\/[a-zA-Z0-9_./-]+$/.test(path) ||
    path.split('/').some(
      (segment) =>
        segment === '..' || segment === '.'
    )
  ) {
    return null
  }

  return `${baseUrl.replace(/\/$/, '')}/${path}`
}

export class ProjectCatalogError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ProjectCatalogError'
  }
}

export async function loadProjectCatalog(
  loadPage,
  {
    pageSize = 50,
    maxPages = 20,
  } = {}
) {
  const items = []
  const slugs = new Set()

  let total = null
  let pageCount = 1

  for (
    let page = 1;
    page <= pageCount;
    page += 1
  ) {
    const result = await loadPage({
      page,
      limit: pageSize,
      sort: 'display-order',
    })

    const meta = result?.pagination

    if (
      !Array.isArray(result?.items) ||
      !meta ||
      !Number.isSafeInteger(meta.total) ||
      meta.total < 0 ||
      meta.page !== page ||
      meta.limit !== pageSize
    ) {
      throw new ProjectCatalogError(
        'Invalid project pagination response.'
      )
    }

    const expectedPages = Math.max(
      1,
      Math.ceil(meta.total / pageSize)
    )

    if (
      Math.max(1, meta.totalPages) !==
        expectedPages ||
      (total !== null && total !== meta.total)
    ) {
      throw new ProjectCatalogError(
        'Project catalogue changed. Please retry.'
      )
    }

    if (expectedPages > maxPages) {
      throw new ProjectCatalogError(
        'Project catalogue exceeds the preview capacity.'
      )
    }

    total = meta.total
    pageCount = expectedPages

    const expectedLength = Math.min(
      pageSize,
      Math.max(0, total - (page - 1) * pageSize)
    )

    if (result.items.length !== expectedLength) {
      throw new ProjectCatalogError(
        'Incomplete project catalogue. Please retry.'
      )
    }

    for (const item of result.items) {
      if (
        !item.slug ||
        slugs.has(item.slug)
      ) {
        throw new ProjectCatalogError(
          'Duplicate or missing project slug.'
        )
      }

      slugs.add(item.slug)
      items.push(item)
    }
  }

  return { items, total }
}

export const PROJECT_PAGE_SIZE = 6

export function paginateProjects(
  items,
  requestedPage,
  pageSize = PROJECT_PAGE_SIZE
) {
  const parsed =
    /^\d+$/.test(String(requestedPage))
      ? Number(requestedPage)
      : 1

  const pageCount = Math.max(
    1,
    Math.ceil(items.length / pageSize)
  )

  const page = Math.min(
    pageCount,
    Math.max(
      1,
      Number.isSafeInteger(parsed)
        ? parsed
        : 1
    )
  )

  const offset = (page - 1) * pageSize

  return {
    page,
    pageCount,
    offset,

    items: items.slice(
      offset,
      offset + pageSize
    ),

    first:
      items.length ? offset + 1 : 0,

    last: Math.min(
      offset + pageSize,
      items.length
    ),

    total: items.length,
  }
}