import {

  experiences,

} from '../../../frontend/src/data/experience.js'

import {

  createExperienceSchema,

} from '../../validators/experienceValidator.js'

import {

  fingerprint,

  normalizeIdentity,

} from './inventory.js'

// ========================================
// DATABASE ID VALIDATION
// ========================================

export function recordId(record) {

  const id =
    typeof record === 'string'

      ? record

      : record?._id || record?.id

  if (

    typeof id !== 'string' ||

    !/^[a-f0-9]{24}$/i.test(id)

  ) {

    throw new Error(
      'Invalid database record ID.'
    )

  }

  return id.toLowerCase()
}

// ========================================
// UTC DATE NORMALIZATION
// ========================================

export function day(value) {

  if (value == null || value === '') {

    return null

  }

  const date = new Date(value)

  return Number.isFinite(date.getTime())

    ? date.toISOString().slice(0, 10)

    : null
}

// ========================================
// PRESERVE TITLES AND DESCRIPTIONS
// ========================================

function description(item) {

  if (!item?.title || !item?.description) {

    throw new Error(
      'Missing experience detail.'
    )

  }

  return `${item.title} — ${item.description}`
}

// ========================================
// RESOLVE REAL PROJECT RELATIONSHIP
// ========================================

export function resolveRelatedProject(
  slug,
  records
) {

  const matches = records.filter(
    record => record.slug === slug
  )

  if (

    matches.length !== 1 ||

    !['draft', 'published']
      .includes(matches[0].publicationStatus)

  ) {

    throw new Error(

      'Related project must exist as one draft or published project: ' +
      slug

    )
  }

  return {

    id: recordId(matches[0]),

    slug,

    publicationStatus:
      matches[0].publicationStatus,

  }
}

// ========================================
// BUILD EXPERIENCE MIGRATION PLAN
// ========================================

export function buildExperiencePlans(

  projectRecords = null,

  source = experiences

) {

  const seen = new Set()

  return source.map((item, index) => {

    const identity = [

      normalizeIdentity(item.organization),

      normalizeIdentity(item.role),

    ].join('|')

    if (seen.has(identity)) {

      throw new Error(
        'Duplicate static experience identity.'
      )

    }

    seen.add(identity)

    if (

      item.employmentType !== 'Internship' ||

      item.status !== 'Ongoing' ||

      item.endDate !== null ||

      !/^\d{4}-\d{2}-\d{2}$/
        .test(item.startDate) ||

      day(item.startDate) !== item.startDate

    ) {

      throw new Error(
        'Unrecognized legacy experience; review before migration.'
      )

    }

    const related =
      projectRecords === null

        ? null

        : resolveRelatedProject(

            item.project.slug,

            projectRecords

          )

    const parsed = createExperienceSchema.parse({

      company: item.organization,

      role: item.role,

      employmentType: 'internship',

      // Do not invent work location or mode.

      location: '',

      workMode: 'unspecified',

      companyWebsite: '',

      startDate: item.startDate,

      endDate: null,

      isCurrent: true,

      description: item.description,

      responsibilities:
        item.responsibilities.map(description),

      // Only completed milestones are achievements.

      achievements: item.milestones

        .filter(
          milestone =>
            milestone.status === 'Completed'
        )

        .map(description),

      // Planned technologies are intentionally
      // excluded from technologies already used.

      technologies:
        item.technologies.map(
          technology => technology.name
        ),

      relatedProjects:
        related ? [related.id] : [],

      displayOrder: index + 1,

    })

    // Convert validated Dates into JSON-compatible
    // values suitable for the REST API.

    const payload = JSON.parse(
      JSON.stringify(parsed)
    )

    return {

      sourceId: item.id,

      relatedSlug: item.project.slug,

      related,

      payload,

      fingerprint: fingerprint(payload),

      sourceFingerprint: fingerprint(item),

    }

  })
}

// ========================================
// COMPARE EXISTING EXPERIENCE RECORD
// ========================================

export function matchesExperience(
  payload,
  record
) {

  if (!record) return false

  return Object.entries(payload).every(
    ([key, value]) => {

      if (

        key === 'startDate' ||

        key === 'endDate'

      ) {

        return value === null

          ? record[key] == null

          : day(value) === day(record[key])

      }

      if (key === 'relatedProjects') {

        try {

          return (

            JSON.stringify(
              value.map(recordId)
            ) ===

            JSON.stringify(
              record[key].map(recordId)
            )

          )

        } catch {

          return false

        }

      }

      if (Array.isArray(value)) {

        return (

          JSON.stringify(value) ===

          JSON.stringify(record[key])

        )

      }

      return value === record[key]

    }
  )
}

// ========================================
// NON-DESTRUCTIVE DUPLICATE DETECTION
// ========================================

export function classifyExperiences(
  plans,
  records
) {

  return plans.map(plan => {

    // A matching company and role requires review,
    // even when employment dates differ.

    const matches = records.filter(record =>

      normalizeIdentity(record.company) ===
        normalizeIdentity(plan.payload.company)

      &&

      normalizeIdentity(record.role) ===
        normalizeIdentity(plan.payload.role)

    )

    const record =
      matches.length === 1

        ? matches[0]

        : null

    const action =

      matches.length === 0

        ? 'CREATE_DRAFT'

        : record?.publicationStatus === 'draft' &&

          matchesExperience(
            plan.payload,
            record
          )

          ? 'MATCHING_DRAFT'

          : 'EXISTING_REVIEW'

    return {

      plan,

      record,

      action,

      matches: matches.length,

    }

  })
}