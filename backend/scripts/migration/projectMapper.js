import {
  projects,
} from '../../../frontend/src/data/projects.js'

import {
  getCaseStudy,
} from '../../../frontend/src/data/caseStudies.js'

import {
  createProjectSchema,
} from '../../validators/projectValidator.js'

import {
  fingerprint,
  normalizeIdentity,
} from './inventory.js'

// ========================================
// LEGACY CATEGORY AND STATUS MAPPING
// ========================================

const categoryMap = {
  'Full Stack': 'full-stack',
  Frontend: 'frontend',
  'E-commerce': 'frontend',
}

const statusMap = {
  'In Development': 'in-progress',
  Prototype: 'in-progress',
  'Academic Project': 'completed',
}

// ========================================
// STRUCTURED CONTENT ENCODING
// ========================================

function encode(...values) {

  if (
    values.some(value =>
      typeof value !== 'string' ||
      !value.trim() ||
      /[|\r\n]/.test(value)
    )
  ) {
    throw new Error(
      'Invalid structured case-study field.'
    )
  }

  return values.join(' | ')
}

// ========================================
// MAP STATIC PROJECT TO API PAYLOAD
// ========================================

export function mapProject(project, study) {

  if (
    !study ||
    !Array.isArray(study.gallery) ||
    study.gallery.length > 0
  ) {
    throw new Error(
      'Missing case study or nonempty legacy gallery; review manually.'
    )
  }

  if (project.slug === 'featured') {
    throw new Error('Reserved project slug.')
  }

  if (
    !study.timeline.every(
      (item, index) =>
        Number(item.phase) === index + 1
    )
  ) {
    throw new Error(
      'Nonsequential timeline; review manually.'
    )
  }

  return createProjectSchema.parse({

    title: project.title,

    slug: project.slug,

    shortDescription: project.description,

    description: project.overview,

    category: categoryMap[project.category],

    status: statusMap[project.status],

    technologies: project.technologies,

    featured: project.featured,

    displayOrder: project.featuredOrder,

    links: {

      github: project.githubUrl || '',

      liveDemo: project.liveUrl || '',

      documentation: '',

    },

    caseStudy: {

      type: study.type,

      role: study.role,

      context: study.context,

      tagline: study.tagline,

      architectureStatus:
        study.architectureStatus,

      overview: study.overview,

      problem: study.problem,

      solution: study.solution,

      features: study.features.map(feature =>
        encode(
          feature.title,
          feature.description,
          feature.status,
          feature.icon
        )
      ),

      architecture: study.architecture
        .map(item =>
          encode(
            item.title,
            item.detail,
            item.icon
          )
        )
        .join('\n'),

      stack: study.stack.map(item =>
        encode(
          item.name,
          item.purpose,
          item.status
        )
      ),

      timeline: study.timeline
        .map(item =>
          encode(
            item.title,
            item.description,
            item.status
          )
        )
        .join('\n'),

      challenges: study.challenges.map(item =>
        encode(
          item.title,
          item.problem,
          item.solution
        )
      ),

      learnings: study.learning,

    },

  })
}

// ========================================
// BUILD VALIDATED MIGRATION PLANS
// ========================================

export function buildProjectPlans(
  source = projects,
  lookup = getCaseStudy
) {

  const slugs = new Set()

  const titles = new Set()

  return source.map(project => {

    const payload = mapProject(
      project,
      lookup(project.slug)
    )

    const title = normalizeIdentity(
      payload.title
    )

    if (
      slugs.has(payload.slug) ||
      titles.has(title)
    ) {
      throw new Error(
        'Duplicate static project identity.'
      )
    }

    slugs.add(payload.slug)

    titles.add(title)

    return {

      slug: payload.slug,

      payload,

      fingerprint: fingerprint(payload),

      cover: {

        path: project.image,

        alt: project.imageAlt,

      },

    }
  })
}

// ========================================
// NON-DESTRUCTIVE PAYLOAD COMPARISON
// ========================================

export function matchesPayload(
  expected,
  actual
) {

  if (Array.isArray(expected)) {

    return (
      Array.isArray(actual) &&
      expected.length === actual.length &&
      expected.every(
        (item, index) =>
          matchesPayload(item, actual[index])
      )
    )
  }

  if (
    expected &&
    typeof expected === 'object'
  ) {

    return Boolean(
      actual &&
      typeof actual === 'object' &&
      Object.keys(expected).every(key =>
        matchesPayload(
          expected[key],
          actual[key]
        )
      )
    )
  }

  return expected === actual
}

// ========================================
// EXISTING DATABASE RECORD CLASSIFICATION
// ========================================

export function classifyProjects(
  plans,
  records
) {

  return plans.map(plan => {

    const matches = records.filter(record =>
      record.slug === plan.slug ||

      normalizeIdentity(record.title) ===
        normalizeIdentity(plan.payload.title)
    )

    const record =
      matches.length === 1
        ? matches[0]
        : null

    const action =
      matches.length === 0

        ? 'CREATE_DRAFT'

        : record?.slug === plan.slug &&
          record.publicationStatus === 'draft' &&
          matchesPayload(plan.payload, record)

          ? 'MATCHING_DRAFT'

          : 'EXISTING_REVIEW'

    return {

      plan,

      action,

      record,

      matches: matches.length,

    }

  })
}