const own = (object, key) =>
  Object.hasOwn(object, key)

function object(value) {
  return value !== null
    && typeof value === 'object'
    && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string'
    ? value.trim()
    : ''
}

function requiredText(value, field) {
  const result = text(value)

  if (!result) {
    throw new TypeError(
      `Missing public field: ${field}`
    )
  }

  return result
}

function list(value) {
  return Array.isArray(value)
    ? value.map(text).filter(Boolean)
    : []
}

function integer(value, fallback = 0) {
  return Number.isSafeInteger(value)
    ? value
    : fallback
}

function date(value) {
  if (!text(value)) return null

  const parsed = new Date(value)

  return Number.isFinite(parsed.getTime())
    ? parsed.toISOString()
    : null
}

function year(value) {
  return Number.isInteger(value)
    && value >= 1900
    && value <= 2200
    ? value
    : null
}

// ========================================
// SAFE EXTERNAL LINKS
// ========================================

export function safePublicUrl(value) {
  const raw = text(value)

  if (!raw) return ''

  try {
    const url = new URL(raw)

    if (
      !['http:', 'https:'].includes(url.protocol)
      || url.username
      || url.password
    ) {
      return ''
    }

    return url.href

  } catch {
    return ''
  }
}

// ========================================
// MEDIA ADAPTER
// ========================================

function media(value) {
  if (!object(value)) return null

  const url = safePublicUrl(value.url)

  if (!url) return null

  return {
    url,
    alt: text(value.alt),
    width: integer(value.width, null),
    height: integer(value.height, null),
    format: text(value.format),
  }
}

// ========================================
// PUBLIC RECORD VALIDATION
// ========================================

function assertPublic(record) {
  if (!object(record)) {
    throw new TypeError(
      'Invalid public record.'
    )
  }

  // Some public projections omit
  // publicationStatus. When present,
  // it must explicitly be published.
  if (
    own(record, 'publicationStatus')
    && record.publicationStatus !== 'published'
  ) {
    throw new TypeError(
      'Unexpected non-public record.'
    )
  }
}

function common(record) {
  assertPublic(record)

  return {
    id: requiredText(
      record._id || record.id,
      'id'
    ),

    displayOrder: integer(record.displayOrder),

    createdAt: date(record.createdAt),
    updatedAt: date(record.updatedAt),
    publishedAt: date(record.publishedAt),
  }
}

// ========================================
// PROJECT ADAPTER
// ========================================

export function adaptPublicProject(record) {
  const base = common(record)

  const slug = requiredText(
    record.slug,
    'slug'
  )

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    throw new TypeError(
      'Invalid project slug.'
    )
  }

  return {
    ...base,

    slug,

    title: requiredText(
      record.title,
      'title'
    ),

    shortDescription: text(
      record.shortDescription
    ),

    description: text(record.description),

    category: text(record.category),

    technologies: list(record.technologies),

    coverImage: media(record.coverImage),

    gallery: Array.isArray(record.gallery)
      ? record.gallery.map(media).filter(Boolean)
      : [],

    links: {
      github: safePublicUrl(
        record.links?.github
      ),

      liveDemo: safePublicUrl(
        record.links?.liveDemo
      ),

      documentation: safePublicUrl(
        record.links?.documentation
      ),
    },

    caseStudy: {
            ...(text(record.caseStudy?.type)
        ? { type: text(record.caseStudy.type) }
        : {}),

      ...(text(record.caseStudy?.role)
        ? { role: text(record.caseStudy.role) }
        : {}),

      ...(text(record.caseStudy?.context)
        ? { context: text(record.caseStudy.context) }
        : {}),

      ...(text(record.caseStudy?.tagline)
        ? { tagline: text(record.caseStudy.tagline) }
        : {}),

      ...(text(record.caseStudy?.architectureStatus)
        ? {
            architectureStatus: text(
              record.caseStudy.architectureStatus
            ),
          }
        : {}),

      ...(list(record.caseStudy?.stack).length
        ? { stack: list(record.caseStudy.stack) }
        : {}),
      overview: text(
        record.caseStudy?.overview
      ),

      problem: text(
        record.caseStudy?.problem
      ),

      solution: text(
        record.caseStudy?.solution
      ),

      architecture: text(
        record.caseStudy?.architecture
      ),

      timeline: text(
        record.caseStudy?.timeline
      ),

      features: list(
        record.caseStudy?.features
      ),

      challenges: list(
        record.caseStudy?.challenges
      ),

      learnings: list(
        record.caseStudy?.learnings
      ),
    },

    featured: record.featured === true,

    status: text(record.status),

    startDate: date(record.startDate),
    endDate: date(record.endDate),
  }
}

// ========================================
// SKILL ADAPTER
// ========================================

export function adaptPublicSkill(record) {
  const base = common(record)

  return {
    ...base,

    name: requiredText(record.name, 'name'),

    slug: text(record.slug),

    category: text(record.category),

    level: text(record.level),

    proficiency:
      Number.isFinite(record.proficiency)
        ? record.proficiency
        : null,

    description: text(record.description),

    icon: text(record.icon),

    iconKey: text(record.iconKey),

    iconUrl: safePublicUrl(record.iconUrl),

    color: /^#[a-f0-9]{6}$/i.test(
      text(record.color)
    )
      ? record.color
      : '',

    featured: record.featured === true,
  }
}

// ========================================
// EXPERIENCE ADAPTER
// ========================================

export function adaptPublicExperience(record) {
  const base = common(record)

  return {
    ...base,

    company: requiredText(
      record.company,
      'company'
    ),

    role: requiredText(
      record.role,
      'role'
    ),

    location: text(record.location),

    employmentType: text(
      record.employmentType
    ),

    workMode: text(record.workMode),

    startDate: date(record.startDate),
    endDate: date(record.endDate),

    isCurrent: record.isCurrent === true,

    description: text(record.description),

    responsibilities: list(
      record.responsibilities
    ),

    achievements: list(record.achievements),

    technologies: list(record.technologies),

    companyLogo: media(record.companyLogo),

    companyWebsite: safePublicUrl(
      record.companyWebsite
    ),

    // Related IDs will later be resolved
    // against the published project collection.
    relatedProjectIds:
      Array.isArray(record.relatedProjects)
        ? [...new Set(
            record.relatedProjects
              .filter((entry) =>
                typeof entry === 'string'
                || (
                  object(entry)
                  && (
                    !own(entry, 'publicationStatus')
                    || entry.publicationStatus
                      === 'published'
                  )
                )
              )
              .map((entry) =>
                typeof entry === 'string'
                  ? entry
                  : text(entry._id || entry.id)
              )
              .filter((id) =>
                /^[a-f0-9]{24}$/i.test(id)
              )
          )]
        : [],
  }
}

// ========================================
// EDUCATION ADAPTER
// ========================================

export function adaptPublicEducation(record) {
  const base = common(record)

  return {
    ...base,

    institution: requiredText(
      record.institution,
      'institution'
    ),

    qualification: requiredText(
      record.qualification,
      'qualification'
    ),

    fieldOfStudy: text(record.fieldOfStudy),

    type: text(record.type),

    status: text(record.status),

    startYear: year(record.startYear),
    endYear: year(record.endYear),

    grade: text(record.grade),

    description: text(record.description),

    achievements: list(record.achievements),

    credentialUrl: safePublicUrl(
      record.credentialUrl
    ),
  }
}

// ========================================
// PAGINATION ADAPTER
// ========================================

function adaptPagination(value) {
  if (
    !object(value)
    || !Number.isSafeInteger(value.page)
    || value.page < 1
    || !Number.isSafeInteger(value.limit)
    || value.limit < 1
    || !Number.isSafeInteger(value.total)
    || value.total < 0
    || !Number.isSafeInteger(value.totalPages)
    || value.totalPages < 0
  ) {
    throw new TypeError(
      'Invalid pagination.'
    )
  }

  return {
    page: value.page,
    limit: value.limit,
    total: value.total,
    totalPages: value.totalPages,

    hasNextPage:
      value.page < value.totalPages,

    hasPreviousPage:
      value.page > 1,
  }
}

function adaptArray(value, adapter) {
  if (!Array.isArray(value)) {
    throw new TypeError(
      'Expected a public array.'
    )
  }

  return value.map(adapter)
}

// ========================================
// GROUPED SKILLS
// ========================================

function adaptGroupedSkills(data) {
  if (
    !object(data)
    || !Array.isArray(data.groups)
  ) {
    throw new TypeError(
      'Invalid grouped skills.'
    )
  }

  const groups = data.groups.map((group) => {
    if (!object(group)) {
      throw new TypeError(
        'Invalid skill group.'
      )
    }

    const skills = adaptArray(
      group.skills,
      adaptPublicSkill
    )

    return {
      category: requiredText(
        group.category,
        'category'
      ),

      skills,

      count: skills.length,
    }
  })

  return {
    groups,

    total: groups.reduce(
      (sum, group) => sum + group.count,
      0
    ),

    limit: integer(data.limit, null),
  }
}

// ========================================
// MAIN PUBLIC DATA ADAPTER
// ========================================

export function adaptPublicData(resource, data) {
  switch (resource) {
    case 'project':
      return adaptPublicProject(data)

    case 'featuredProjects':
      return adaptArray(
        data,
        adaptPublicProject
      )

    case 'groupedSkills':
      return adaptGroupedSkills(data)

    case 'projects':
    case 'skills':
    case 'experiences':
    case 'educations': {
      if (!object(data)) {
        throw new TypeError(
          'Invalid public list.'
        )
      }

      const adapters = {
        projects: adaptPublicProject,
        skills: adaptPublicSkill,
        experiences: adaptPublicExperience,
        educations: adaptPublicEducation,
      }

      return {
        items: adaptArray(
          resource === 'projects'
            ? data.projects
            : data.items,

          adapters[resource]
        ),

        pagination: adaptPagination(
          data.pagination
        ),
      }
    }

    default:
      throw new TypeError(
        'Unknown public resource.'
      )
  }
}