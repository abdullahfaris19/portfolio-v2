const caseTextFields = [
  'overview',
  'problem',
  'solution',
  'architecture',
  'timeline',
]

const caseArrayFields = [
  'features',
  'challenges',
  'learnings',
]

const linkFields = [
  'github',
  'liveDemo',
  'documentation',
]

function dateValue(value) {
  return value ? String(value).slice(0, 10) : ''
}

function lines(value) {
  return Array.isArray(value)
    ? value.join('\n')
    : ''
}

function parseLines(value) {
  return value
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(Boolean)
}

function validDate(value) {
  if (!value) return true

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(value)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

function validUrl(value) {
  if (!value) return true

  try {
    const url = new URL(value)

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

function generateSlug(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function makeProjectForm(
  project = {},
  options
) {
  return {
    title: project.title ?? '',
    slug: project.slug ?? '',
    shortDescription: project.shortDescription ?? '',
    description: project.description ?? '',

    category:
      project.category ??
      options.categories[0] ??
      '',

    status:
      project.status ??
      (
        options.statuses.includes('in-progress')
          ? 'in-progress'
          : options.statuses[0]
      ) ??
      '',

    technologies: lines(project.technologies),

    featured: Boolean(project.featured),

    displayOrder: String(
      project.displayOrder ?? 0
    ),

    startDate: dateValue(project.startDate),
    endDate: dateValue(project.endDate),

    github: project.links?.github ?? '',
    liveDemo: project.links?.liveDemo ?? '',
    documentation: project.links?.documentation ?? '',

    overview: project.caseStudy?.overview ?? '',
    problem: project.caseStudy?.problem ?? '',
    solution: project.caseStudy?.solution ?? '',
    architecture: project.caseStudy?.architecture ?? '',
    timeline: project.caseStudy?.timeline ?? '',

    features: lines(project.caseStudy?.features),
    challenges: lines(project.caseStudy?.challenges),
    learnings: lines(project.caseStudy?.learnings),
  }
}

export function validateProjectForm(
  values,
  options,
  isEdit = false
) {
  const errors = {}

  const title = values.title.trim()

  if (title.length < 3 || title.length > 150) {
    errors.title = 'Enter 3–150 characters.'
  }

  const summary = values.shortDescription.trim()

  if (!summary || summary.length > 300) {
    errors.shortDescription =
      'Enter a short description of 1–300 characters.'
  }

  if (values.description.trim().length > 15000) {
    errors.description =
      'Maximum 15,000 characters allowed.'
  }

  if (!options.categories.includes(values.category)) {
    errors.category = 'Select a valid category.'
  }

  if (!options.statuses.includes(values.status)) {
    errors.status = 'Select a valid project status.'
  }

  if (!isEdit) {
    const slug =
      values.slug.trim().toLowerCase() ||
      generateSlug(title)

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      slug.length > 180 ||
      slug === 'featured'
    ) {
      errors.slug =
        'Enter a valid, non-reserved URL slug.'
    }
  }

  function validateList(field, max, maxLength) {
    const items = parseLines(values[field])

    if (items.length > max) {
      errors[field] =
        `Maximum ${max} items allowed.`
    } else if (
      items.some(item => item.length > maxLength)
    ) {
      errors[field] =
        `Each item must contain at most ${maxLength} characters.`
    }
  }

  validateList('technologies', 30, 80)
  validateList('features', 30, 500)
  validateList('challenges', 30, 1000)
  validateList('learnings', 30, 1000)

  if (
    !/^\d+$/.test(values.displayOrder) ||
    Number(values.displayOrder) > 100000
  ) {
    errors.displayOrder =
      'Enter a whole number between 0 and 100000.'
  }

  if (!validDate(values.startDate)) {
    errors.startDate = 'Enter a valid start date.'
  }

  if (!validDate(values.endDate)) {
    errors.endDate = 'Enter a valid end date.'
  }

  if (
    values.startDate &&
    values.endDate &&
    values.endDate < values.startDate
  ) {
    errors.endDate =
      'End date cannot be before start date.'
  }

  for (const field of linkFields) {
    const value = values[field].trim()

    if (
      value.length > 2048 ||
      !validUrl(value)
    ) {
      errors[field] =
        'Enter a valid HTTP or HTTPS URL.'
    }
  }

  for (const field of caseTextFields) {
    const max = field === 'timeline'
      ? 5000
      : 10000

    if (values[field].trim().length > max) {
      errors[field] =
        `Maximum ${max} characters allowed.`
    }
  }

  return errors
}

function normalize(values) {
  return {
    title: values.title.trim(),
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
    category: values.category,
    status: values.status,
    technologies: parseLines(values.technologies),
    featured: Boolean(values.featured),
    displayOrder: Number(values.displayOrder),
    startDate: values.startDate || null,
    endDate: values.endDate || null,

    links: Object.fromEntries(
      linkFields.map(field => [
        field,
        values[field].trim(),
      ])
    ),

    caseStudy: {
      ...Object.fromEntries(
        caseTextFields.map(field => [
          field,
          values[field].trim(),
        ])
      ),

      ...Object.fromEntries(
        caseArrayFields.map(field => [
          field,
          parseLines(values[field]),
        ])
      ),
    },
  }
}

function equal(first, second) {
  return JSON.stringify(first) === JSON.stringify(second)
}

export function buildProjectPayload(
  values,
  initial = null
) {
  const current = normalize(values)

  // Creating a new project.
  if (!initial) {
    const slug = values.slug.trim().toLowerCase()

    return {
      ...current,
      ...(slug ? { slug } : {}),
    }
  }

  // Updating an existing project.
  const original = normalize(initial)

  const changes = {}

  for (const [field, value] of Object.entries(current)) {
    if (
      field === 'links' ||
      field === 'caseStudy'
    ) {
      const nestedChanges = {}

      for (const [key, nestedValue] of Object.entries(value)) {
        if (!equal(nestedValue, original[field][key])) {
          nestedChanges[key] = nestedValue
        }
      }

      if (Object.keys(nestedChanges).length > 0) {
        changes[field] = nestedChanges
      }
    } else if (!equal(value, original[field])) {
      changes[field] = value
    }
  }

  return changes
}