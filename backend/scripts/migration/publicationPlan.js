import {
  projects,
} from '../../../frontend/src/data/projects.js'

import {
  getCaseStudy,
} from '../../../frontend/src/data/caseStudies.js'

import {
  technologies,
} from '../../../frontend/src/data/technologies.js'

import {
  buildExperiencePlans,
  matchesExperience,
} from './experienceMapper.js'

import {
  buildEducationPlans,
  matchesEducation,
  qualificationKey,
} from './educationMapper.js'

import {
  fingerprint,
  normalizeIdentity,
} from './inventory.js'

// ========================================
// RELEASE CONFIGURATION
// ========================================

export const PUBLICATION_ORDER = Object.freeze([
  'projects',
  'skills',
  'experiences',
  'educations',
])

export const EXPECTED_COUNTS = Object.freeze({
  projects: 4,
  skills: 18,
  experiences: 1,
  educations: 4,
})

export const EXPECTED_TOTAL = 27

const allowedStates = [
  'draft',
  'published',
  'archived',
]

// ========================================
// RECORD IDENTIFIERS
// ========================================

export function publicationId(record) {
  const id = typeof record === 'string'
    ? record
    : String(record?._id ?? record?.id ?? '')

  if (!/^[a-f0-9]{24}$/i.test(id)) {
    throw new Error(
      'Invalid publication record ID.'
    )
  }

  return id.toLowerCase()
}

export function targetKey(target) {
  return `${target.collection}:${target.id}`
}

// ========================================
// CONTENT AND STATE FINGERPRINTS
// ========================================

export function contentFingerprint(record) {
  const {
    _id,
    id,
    __v,
    revision,
    publicationStatus,
    publishedAt,
    updatedAt,
    ...content
  } = record

  // Populated experience references can change
  // representation after a project is published.
  // Preserve the underlying relationship IDs.

  if (Array.isArray(content.relatedProjects)) {
    content.relatedProjects =
      content.relatedProjects.map(publicationId)
  }

  return fingerprint(content)
}

export function stateFingerprint(record) {
  return fingerprint({
    id: publicationId(record),

    status: record.publicationStatus,

    updatedAt: record.updatedAt ?? null,

    publishedAt: record.publishedAt ?? null,

    revision: record.revision ?? record.__v ?? null,

    content: contentFingerprint(record),
  })
}

// ========================================
// VALIDATE ONE UNIQUE RECORD
// ========================================

function uniqueMatch(records, predicate, label) {
  const matches = records.filter(predicate)

  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly one record for ${label}; found ${matches.length}.`
    )
  }

  return matches[0]
}

function requireCondition(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

function target(
  collection,
  sourceId,
  label,
  record
) {
  requireCondition(
    allowedStates.includes(
      record.publicationStatus
    ),

    `Invalid publication state: ${sourceId}`
  )

  return {
    collection,

    sourceId,

    label,

    id: publicationId(record),

    record,

    contentHash: contentFingerprint(record),

    stateHash: stateFingerprint(record),
  }
}

// ========================================
// SELECT MIGRATED PROJECTS
// ========================================

function selectProjects(records) {
  return projects.map(source => {
    const record = uniqueMatch(
      records,

      item =>
        item.slug === source.slug ||
        normalizeIdentity(item.title) ===
          normalizeIdentity(source.title),

      `project ${source.slug}`
    )

    requireCondition(
      record.slug === source.slug &&
      record.title === source.title,

      `Project identity mismatch: ${source.slug}`
    )

    requireCondition(
      record.shortDescription?.trim() &&
      record.description?.trim() &&
      Array.isArray(record.technologies) &&
      record.technologies.length > 0,

      `Project content incomplete: ${source.slug}`
    )

    requireCondition(
      record.featured === source.featured,

      `Featured project setting changed: ${source.slug}`
    )

    const actualTechnologies =
      record.technologies.map(normalizeIdentity)

    requireCondition(
      source.technologies.every(
        value =>
          actualTechnologies.includes(
            normalizeIdentity(value)
          )
      ),

      `Project technologies changed: ${source.slug}`
    )

    const study = getCaseStudy(source.slug)

    requireCondition(
      study && record.caseStudy,

      `Missing case study: ${source.slug}`
    )

    for (const field of [
      'overview',
      'problem',
      'solution',
    ]) {
      requireCondition(
        normalizeIdentity(record.caseStudy[field]) ===
          normalizeIdentity(study[field]) &&
        Boolean(normalizeIdentity(study[field])),

        `Case study ${field} mismatch: ${source.slug}`
      )
    }

    return target(
      'projects',
      source.slug,
      source.title,
      record
    )
  })
}

// ========================================
// SELECT MIGRATED SKILLS
// ========================================

function selectSkills(records) {
  return technologies.map(source => {
    const record = uniqueMatch(
      records,

      item =>
        item.slug === source.id ||
        normalizeIdentity(item.name) ===
          normalizeIdentity(source.name),

      `skill ${source.id}`
    )

    const category =
      source.category === 'languages'
        ? 'programming'
        : source.category

    const expectedColor =
      /^#[a-f0-9]{6}$/i.test(source.color || '')
        ? source.color
        : '#64748B'

    requireCondition(
      record.slug === source.id &&
      record.name === source.name &&
      record.category === category &&
      record.iconKey === source.icon &&
      String(record.color).toLowerCase() ===
        expectedColor.toLowerCase() &&
      [
        'beginner',
        'intermediate',
        'advanced',
        'expert',
      ].includes(record.level),

      `Skill data mismatch: ${source.id}`
    )

    return target(
      'skills',
      source.id,
      source.name,
      record
    )
  })
}

// ========================================
// SELECT MIGRATED EXPERIENCE
// ========================================

function selectExperiences(catalogues) {
  const plans = buildExperiencePlans(
    catalogues.projects
  )

  return plans.map(plan => {
    const record = uniqueMatch(
      catalogues.experiences,

      item =>
        normalizeIdentity(item.company) ===
          normalizeIdentity(plan.payload.company) &&
        normalizeIdentity(item.role) ===
          normalizeIdentity(plan.payload.role),

      `experience ${plan.sourceId}`
    )

    requireCondition(
      matchesExperience(plan.payload, record),

      `Experience content mismatch: ${plan.sourceId}`
    )

    return target(
      'experiences',

      plan.sourceId,

      `${record.company} — ${record.role}`,

      record
    )
  })
}

// ========================================
// SELECT MIGRATED EDUCATION
// ========================================

function selectEducations(records) {
  return buildEducationPlans().map(plan => {
    const record = uniqueMatch(
      records,

      item =>
        plan.aliases.includes(
          qualificationKey(item.qualification)
        ),

      `education ${plan.sourceId}`
    )

    requireCondition(
      matchesEducation(plan.payload, record),

      `Education content mismatch: ${plan.sourceId}`
    )

    return target(
      'educations',

      plan.sourceId,

      record.qualification,

      record
    )
  })
}

// ========================================
// VALIDATE COMPLETE TARGET SET
// ========================================

export function assertTargetSet(targets) {
  requireCondition(
    Array.isArray(targets) &&
    targets.length === EXPECTED_TOTAL,

    `Expected exactly ${EXPECTED_TOTAL} release targets.`
  )

  const keys = new Set()
  const sources = new Set()

  for (const item of targets) {
    requireCondition(
      PUBLICATION_ORDER.includes(item.collection),

      'Unknown release collection.'
    )

    requireCondition(
      publicationId(item.id) ===
        publicationId(item.record),

      'Target record ID mismatch.'
    )

    requireCondition(
      !keys.has(targetKey(item)),

      'Duplicate release record ID.'
    )

    const sourceKey =
      `${item.collection}:${item.sourceId}`

    requireCondition(
      !sources.has(sourceKey),

      'Duplicate release source identity.'
    )

    requireCondition(
      item.contentHash ===
        contentFingerprint(item.record) &&
      item.stateHash ===
        stateFingerprint(item.record),

      'Release snapshot fingerprint mismatch.'
    )

    keys.add(targetKey(item))
    sources.add(sourceKey)
  }

  for (const collection of PUBLICATION_ORDER) {
    const count = targets.filter(
      item => item.collection === collection
    ).length

    requireCondition(
      count === EXPECTED_COUNTS[collection],

      `Unexpected target count: ${collection}`
    )
  }
}

export function selectPublicationTargets(
  catalogues
) {
  for (const collection of PUBLICATION_ORDER) {
    requireCondition(
      Array.isArray(catalogues[collection]),

      `Missing catalogue: ${collection}`
    )
  }

  const targets = [
    ...selectProjects(catalogues.projects),

    ...selectSkills(catalogues.skills),

    ...selectExperiences(catalogues),

    ...selectEducations(catalogues.educations),
  ]

  assertTargetSet(targets)

  return targets
}

// ========================================
// PUBLIC CATALOGUE CONSISTENCY
// ========================================

export function assertPublicVisibility(
  adminCatalogues,
  publicCatalogues
) {
  for (const collection of PUBLICATION_ORDER) {
    const expected = adminCatalogues[collection]
      .filter(
        item => item.publicationStatus === 'published'
      )
      .map(publicationId)
      .sort()

    const visible = publicCatalogues[collection]
      .map(publicationId)
      .sort()

    requireCondition(
      fingerprint(expected) === fingerprint(visible),

      `Public visibility mismatch: ${collection}`
    )
  }

  return true
}

// ========================================
// CREATE PRE-PUBLICATION PLAN
// ========================================

export function createPublicationPlan(
  adminCatalogues,
  publicCatalogues
) {
  assertPublicVisibility(
    adminCatalogues,
    publicCatalogues
  )

  const targets = selectPublicationTargets(
    adminCatalogues
  )

  for (const item of targets) {
    requireCondition(
      item.record.publicationStatus === 'draft',

      `Target is not a draft: ${item.sourceId}`
    )
  }

  return {
    version: 1,

    database: 'portfolio_v2',

    targets,

    // Keep complete pre-release admin snapshots,
    // including records outside the release.

    backup: adminCatalogues,
  }
}

export function publicationApproval(plan) {
  return fingerprint({
    operation: 'portfolio-publication-v1',
    plan,
  })
}

// ========================================
// VERIFY RELEASE CONTENT AND PROTECTION
// ========================================

export function verifyPublishedRelease(
  plan,
  adminCatalogues,
  publicCatalogues
) {
  assertTargetSet(plan.targets)

  assertPublicVisibility(
    adminCatalogues,
    publicCatalogues
  )

  const targetKeys = new Set(
    plan.targets.map(targetKey)
  )

  for (const item of plan.targets) {
    const record = adminCatalogues[item.collection]
      .find(
        entry => publicationId(entry) === item.id
      )

    requireCondition(
      record &&
      record.publicationStatus === 'published' &&
      contentFingerprint(record) === item.contentHash,

      `Published content verification failed: ${item.sourceId}`
    )
  }

  // Ensure pre-existing records outside this release
  // have not been changed by publication.

  for (const collection of PUBLICATION_ORDER) {
    const current = adminCatalogues[collection]

    for (const previous of plan.backup[collection]) {
      const key =
        `${collection}:${publicationId(previous)}`

      if (targetKeys.has(key)) continue

      const record = current.find(
        entry =>
          publicationId(entry) ===
            publicationId(previous)
      )

      requireCondition(
        record &&
        stateFingerprint(record) ===
          stateFingerprint(previous),

        `Unrelated content changed: ${key}`
      )
    }
  }

  return true
}