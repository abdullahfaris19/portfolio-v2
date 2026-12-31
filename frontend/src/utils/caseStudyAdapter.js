const ARCHITECTURE_ICONS = new Set([
  'users',
  'monitor',
  'server',
  'database',
  'code',
])

const FEATURE_ICONS = new Set([
  'layers',
  'warehouse',
  'package',
  'cart',
  'shield',
  'code',
  'sparkles',
  'coffee',
  'zap',
  'monitor',
  'gift',
  'calendar',
  'database',
  'users',
])

const STATUSES = new Map([
  ['completed', 'Completed'],
  ['in development', 'In Development'],
  ['in-progress', 'In Development'],
  ['planned', 'Planned'],
  ['prototype', 'Prototype'],
  ['maintained', 'Maintained'],
  ['documented', 'Documented'],
    ['implemented', 'Implemented'],
])

const text = (value) =>
  typeof value === 'string'
    ? value.trim()
    : ''

const list = (value) =>
  Array.isArray(value)
    ? value.map(text).filter(Boolean)
    : []

const lines = (value) =>
  text(value)
    .split(/\r?\n/)
    .map(text)
    .filter(Boolean)

const number = (index) =>
  String(index + 1).padStart(2, '0')

const status = (value) =>
  STATUSES.get(text(value).toLowerCase()) || ''

const columns = (value) =>
  value.split('|').map(text)

// ========================================
// PUBLIC PROJECT VALIDATION
// ========================================

export function isCaseStudySlug(value) {
  return (
    typeof value === 'string' &&
    value.length <= 180 &&
    value !== 'featured' &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
  )
}

function isPublicRecord(record) {
  return Boolean(
    record &&
    isCaseStudySlug(record.slug) &&
    text(record.title) &&
    (
      record.publicationStatus == null ||
      record.publicationStatus === '' ||
      record.publicationStatus === 'published'
    )
  )
}

// ========================================
// SAFE IMAGE URL RESOLUTION
// ========================================

function safeHttpUrl(value) {
  if (!text(value)) return null

  try {
    const url = new URL(value)

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
      ? url.href
      : null
  } catch {
    return null
  }
}

export function resolveCaseStudyImage(
  image,
  baseUrl = '/'
) {
  const src = text(image?.src)

  if (!src) return null

  if (image.source === 'api') {
    return safeHttpUrl(src)
  }

  if (/^https?:\/\//i.test(src)) {
    return safeHttpUrl(src)
  }

  if (src.startsWith('//')) {
    return null
  }

  const path = src.replace(/^\/+/, '')

  try {
    const decoded = decodeURIComponent(path)

    if (
      !decoded ||
      /[:\\?#]/.test(decoded) ||
[...decoded].some(
  (char) => char.charCodeAt(0) < 32
) ||
      decoded.split('/').some(
        (segment) =>
          segment === '..' || segment === '.'
      )
    ) {
      return null
    }
  } catch {
    return null
  }

  return `${baseUrl.replace(/\/$/, '')}/${path}`
}

// ========================================
// CLOUDINARY GALLERY
// ========================================

function adaptGallery(record) {
  const gallery = Array.isArray(record.gallery)
    ? record.gallery
    : []

  const candidates = gallery.some(
    (image) => safeHttpUrl(image?.url)
  )
    ? gallery
    : [record.coverImage]

  const urls = new Set()
  const images = []

  for (const media of candidates) {
    const src = safeHttpUrl(media?.url)

    if (!src || urls.has(src)) continue

    urls.add(src)

    const title =
      text(media.alt) ||
      `Screenshot ${number(images.length)}`

    images.push({
      source: 'api',

      src,

      title,

      alt:
        text(media.alt) ||
        `${record.title} ${title}`,

      caption: '',

      width:
        Number.isInteger(media.width) &&
        media.width > 0
          ? media.width
          : undefined,

      height:
        Number.isInteger(media.height) &&
        media.height > 0
          ? media.height
          : undefined,
    })
  }

  return images
}

// ========================================
// PROJECT FEATURES
// ========================================

function adaptFeatures(value) {
  return list(value).map((entry, index) => {
    const parts = columns(entry)

    const [
      title,
      description,
      state,
      icon,
    ] = parts

    const structured =
      parts.length >= 2 &&
      parts.length <= 4 &&
      title &&
      description &&
      (!state || status(state)) &&
      (!icon || FEATURE_ICONS.has(icon))

    return {
      key: `feature-${number(index)}`,

      title: structured
        ? title
        : `Feature ${number(index)}`,

      description: structured
        ? description
        : entry,

      status: structured
        ? status(state) || 'Documented'
        : 'Documented',

      icon: structured && icon
        ? icon
        : 'code',
    }
  })
}

// ========================================
// ARCHITECTURE DIAGRAM
// ========================================

function adaptArchitecture(value) {
  const source = text(value)

  if (!source) return []

  const parsed = lines(source).map(columns)

  if (
    !parsed.every(
      (parts) =>
        (parts.length === 2 ||
          parts.length === 3) &&
        parts[0] &&
        parts[1] &&
        (
          !parts[2] ||
          ARCHITECTURE_ICONS.has(parts[2])
        )
    )
  ) {
    return [
      {
        key: 'architecture-overview',

        title: 'Architecture overview',

        detail: source,

        icon: 'code',
      },
    ]
  }

  return parsed.map(
    ([title, detail, icon], index) => ({
      key: `architecture-${number(index)}`,

      title,

      detail,

      icon: icon || 'code',
    })
  )
}

// ========================================
// DEVELOPMENT TIMELINE
// ========================================

function adaptTimeline(value) {
  const source = text(value)

  if (!source) return []

  const parsed = lines(source).map(columns)

  if (
    !parsed.every(
      (parts) =>
        (parts.length === 2 ||
          parts.length === 3) &&
        parts[0] &&
        parts[1] &&
        (!parts[2] || status(parts[2]))
    )
  ) {
    return [
      {
        phase: 1,

        title: 'Timeline overview',

        description: source,

        status: 'Documented',
      },
    ]
  }

  return parsed.map(
    ([title, description, state], index) => ({
      phase: index + 1,

      title,

      description,

      status: status(state) || 'Documented',
    })
  )
}

// ========================================
// CHALLENGES AND SOLUTIONS
// ========================================

function adaptChallenges(value) {
  return list(value).map((entry, index) => {
    const parts = columns(entry)

    const structured =
      parts.length === 3 &&
      parts.every(Boolean)

    return {
      key: `challenge-${number(index)}`,

      title: structured
        ? parts[0]
        : `Challenge ${number(index)}`,

      problem: structured
        ? parts[1]
        : entry,

      solution: structured
        ? parts[2]
        : 'Solution not documented.',
    }
  })
}

// ========================================
// MAIN CASE STUDY ADAPTER
// ========================================

function adaptStack(value, technologies) {

  const entries = list(value).map(columns)

  const structured =
    entries.length > 0 &&
    entries.every(parts =>
      parts.length === 3 &&
      parts.every(Boolean)
    )

  if (structured) {

    return entries.map(
      ([name, purpose, status]) => ({
        name,
        purpose,
        status,
      })
    )
  }

  return [
    ...new Set(list(technologies)),
  ].map(name => ({

    name,

    purpose:
      'Listed in the project technology stack.',

    status: 'Listed',

  }))
}

export function adaptDynamicCaseStudy(
  record,
  categoryLabel = ''
) {
  if (!isPublicRecord(record)) {
    return null
  }

  const raw = record.caseStudy || {}

  const study = {
        type:
      text(raw.type) ||
      text(categoryLabel) ||
      text(record.category) ||
      'Project',

    role: text(raw.role),

    context: text(raw.context),

    tagline:
      text(raw.tagline) ||
      text(record.shortDescription) ||
      text(record.description) ||
      text(record.title),

    overview:
      text(raw.overview) ||
      text(record.description) ||
      text(record.shortDescription) ||
      'Detailed overview not yet available.',

    problem: text(raw.problem),

    solution: text(raw.solution),

    features: adaptFeatures(raw.features),

    architecture:
      adaptArchitecture(raw.architecture),

        architectureStatus:
      text(raw.architectureStatus) ||
      'Documented application architecture',

    gallery: adaptGallery(record),

    stack: adaptStack(
      raw.stack,
      record.technologies
    ),

    timeline: adaptTimeline(raw.timeline),

    challenges:
      adaptChallenges(raw.challenges),

    learning: [
      ...new Set(list(raw.learnings)),
    ],
  }

  const sectionIds = ['overview']

  if (study.problem) {
    sectionIds.push('problem')
  }

  if (study.solution) {
    sectionIds.push('solution')
  }

  if (study.features.length) {
    sectionIds.push('features')
  }

  if (study.architecture.length) {
    sectionIds.push('architecture')
  }

  sectionIds.push('gallery')

  if (study.stack.length) {
    sectionIds.push('technology')
  }

  if (study.timeline.length) {
    sectionIds.push('timeline')
  }

  if (study.challenges.length) {
    sectionIds.push('challenges')
  }

  if (study.learning.length) {
    sectionIds.push('learning')
  }

  return {
    study,
    sectionIds,
  }
}

// ========================================
// PREVIOUS AND NEXT PROJECTS
// ========================================

export function getCaseStudyNeighbours(
  records,
  slug
) {
  const seen = new Set()
  const projects = []

  for (const record of (
    Array.isArray(records) ? records : []
  )) {
    if (
      !isPublicRecord(record) ||
      seen.has(record.slug)
    ) {
      continue
    }

    seen.add(record.slug)

    projects.push({
      slug: record.slug,
      title: record.title,
    })
  }

  const index = projects.findIndex(
    (project) => project.slug === slug
  )

  if (index < 0) {
    return {
      index: null,
      previous: null,
      next: null,
    }
  }

  return {
    index,

    previous: projects[index - 1] || null,

    next: projects[index + 1] || null,
  }
}