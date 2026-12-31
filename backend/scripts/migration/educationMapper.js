import {
  education,
  qualifications,
} from '../../../frontend/src/data/education.js'

import {
  createEducationSchema,
} from '../../validators/educationValidator.js'

import {
  fingerprint,
  normalizeIdentity,
} from './inventory.js'

// ========================================
// LEGACY EDUCATION CONFIGURATION
// ========================================

const definitions = Object.freeze({
  'seusl-degree': {
    type: 'degree',
    status: 'in-progress',
    sourceStatus: 'In Progress',
    period: 'Expected graduation: 2027',
    endYear: 2027,
    fieldOfStudy: 'Management and Information Technology',
  },

  'cloud-accounting': {
    type: 'diploma',
    status: 'completed',
    sourceStatus: 'Completed',
    period: 'Completed November 2025',
    endYear: 2025,
    fieldOfStudy: 'Cloud Based Accounting',
    credentialId: 'accounting-diploma',
  },

  'english-diploma': {
    type: 'diploma',
    status: 'completed',
    sourceStatus: 'Completed',
    period: 'Completed 2021',
    endYear: 2021,
    fieldOfStudy: 'English Language',
    credentialId: 'english-diploma',
  },

  'advanced-level': {
    type: 'school',
    status: 'completed',
    sourceStatus: 'Completed',
    period: '2022',
    endYear: 2022,
    fieldOfStudy: 'Arts Stream',
    grade: '3 A Passes',
    credentialId: 'advanced-level',
  },
})

// ========================================
// RECORD IDENTIFIERS
// ========================================

export function educationRecordId(record) {
  const raw = typeof record === 'string'
    ? record
    : String(record?._id ?? record?.id ?? '')

  if (!/^[a-f0-9]{24}$/i.test(raw)) {
    throw new Error('Invalid education record ID.')
  }

  return raw.toLowerCase()
}

export function qualificationKey(value) {
  return normalizeIdentity(value)
    .replace(/[^\p{L}\p{N}]+/gu, '')
}

// ========================================
// BUILD MIGRATION PLANS
// ========================================

export function buildEducationPlans(
  source = education,
  credentials = qualifications
) {
  if (
    !Array.isArray(source) ||
    source.length !== 4 ||
    new Set(source.map(item => item.id)).size !== 4
  ) {
    throw new Error(
      'Expected four unique legacy education records.'
    )
  }

  if (
    !Array.isArray(credentials) ||
    credentials.length !== 3 ||
    new Set(credentials.map(item => item.id)).size !== 3
  ) {
    throw new Error(
      'Expected three unique legacy qualification cards.'
    )
  }

  const usedCredentials = new Set()

  const plans = source.map((item, index) => {
    const definition = definitions[item.id]

    if (!Object.hasOwn(definitions, item.id)) {
      throw new Error(
        'Unrecognized legacy education record.'
      )
    }

    if (
      item.period !== definition.period ||
      item.status !== definition.sourceStatus
    ) {
      throw new Error(
        `Education period or status changed: ${item.id}`
      )
    }

    const credential = definition.credentialId
      ? credentials.find(
          entry => entry.id === definition.credentialId
        )
      : null

    if (
      definition.credentialId &&
      !credential
    ) {
      throw new Error(
        `Missing linked qualification: ${item.id}`
      )
    }

    if (credential) {
      usedCredentials.add(credential.id)

      if (
        !String(credential.date)
          .endsWith(String(definition.endYear))
      ) {
        throw new Error(
          `Qualification date mismatch: ${item.id}`
        )
      }
    }

    const institution =
      item.institution?.trim() ||
      credential?.issuer?.trim()

    if (!institution) {
      throw new Error(
        `Institution missing: ${item.id}`
      )
    }

    if (
      credential &&
      normalizeIdentity(institution) !==
        normalizeIdentity(credential.issuer)
    ) {
      throw new Error(
        `Institution mismatch: ${item.id}`
      )
    }

    const payload = createEducationSchema.parse({
      institution,

      qualification: item.qualification,

      fieldOfStudy: definition.fieldOfStudy,

      type: definition.type,

      // Unknown start years are deliberately omitted.

      endYear: definition.endYear,

      status: definition.status,

      grade: definition.grade || '',

      description: item.description || '',

      achievements: item.highlights || [],

      ...(credential?.credentialUrl
        ? { credentialUrl: credential.credentialUrl }
        : {}),

      displayOrder: index + 1,
    })

    return {
      sourceId: item.id,

      payload,

      legacyPeriod: item.period,

      credentialId: credential?.id || null,

      legacyCredentialDate:
        credential?.date || null,

      aliases: [
        ...new Set(
          [
            item.qualification,
            credential?.title,
          ]
            .filter(Boolean)
            .map(qualificationKey)
        ),
      ],

      sourceFingerprint: fingerprint({
        item,
        credential,
        definition,
      }),
    }
  })

  if (usedCredentials.size !== credentials.length) {
    throw new Error(
      'Unlinked legacy qualification detected.'
    )
  }

  return plans
}

// ========================================
// NORMALIZED DATABASE COMPARISON
// ========================================

export function canonicalEducation(record) {
  return {
    institution: record.institution,

    qualification: record.qualification,

    fieldOfStudy: record.fieldOfStudy ?? '',

    type: record.type,

    startYear: record.startYear ?? null,

    endYear: record.endYear ?? null,

    status: record.status,

    grade: record.grade ?? '',

    description: record.description ?? '',

    achievements: record.achievements ?? [],

    credentialUrl: record.credentialUrl ?? '',

    displayOrder: record.displayOrder ?? null,
  }
}

export function matchesEducation(payload, record) {
  if (!record) return false

  return (
    fingerprint(canonicalEducation(payload)) ===
    fingerprint(canonicalEducation(record))
  )
}

// ========================================
// DUPLICATE DETECTION
// ========================================

export function classifyEducations(plans, records) {
  return plans.map(plan => {
    const candidates = records.filter(record =>
      plan.aliases.includes(
        qualificationKey(record.qualification)
      )
    )

    if (candidates.length === 0) {
      return {
        plan,
        action: 'CREATE_DRAFT',
        record: null,
        matches: 0,
      }
    }

    const record = candidates.length === 1
      ? candidates[0]
      : null

    if (
      record &&
      record.publicationStatus === 'draft' &&
      matchesEducation(plan.payload, record)
    ) {
      return {
        plan,
        action: 'MATCHING_DRAFT',
        record,
        matches: 1,
      }
    }

    return {
      plan,
      action: 'EXISTING_REVIEW',
      record,
      matches: candidates.length,
    }
  })
}