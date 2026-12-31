import {
  safePublicUrl,
} from './publicContentAdapters.js'

import {
  education as legacyEducation,
  qualifications as legacyQualifications,
} from '../data/education.js'

import {
  EDUCATION_LEGACY_DETAIL_MAP,
} from '../config/educationContent.js'

// ========================================
// EDUCATION TYPE LABELS
// ========================================

const typeLabels = {
  degree: 'Degree',
  diploma: 'Diploma',
  certificate: 'Certificate',
  school: 'School',
  other: 'Other',
}

const statusLabels = {
  'in-progress': 'In Progress',
  completed: 'Completed',
  paused: 'Paused',
}

// ========================================
// LEGACY QUALIFICATION RELATIONSHIPS
// ========================================

const legacyLinks = {
  'seusl-degree': {
    type: 'degree',
    status: 'in-progress',
    endYear: 2027,
  },

  'cloud-accounting': {
    type: 'diploma',
    status: 'completed',
    endYear: 2025,
    credentialId: 'accounting-diploma',
  },

  'english-diploma': {
    type: 'diploma',
    status: 'completed',
    endYear: 2021,
    credentialId: 'english-diploma',
  },

  'advanced-level': {
    type: 'school',
    status: 'completed',
    endYear: 2022,
    credentialId: 'advanced-level',
  },
}

// ========================================
// VALIDATION HELPERS
// ========================================

function validYear(value) {
  return Number.isInteger(value)
    && value >= 1900
    && value <= 2200
      ? value
      : null
}

function label(mapping, value, fallback) {
  return Object.hasOwn(mapping, value)
    ? mapping[value]
    : fallback
}

// ========================================
// SAFE CREDENTIAL URL
// ========================================

export function getSafeCredentialUrl(value) {
  const url = safePublicUrl(value)

  return url.startsWith('https://')
    ? url
    : null
}

// ========================================
// EDUCATION PERIOD FORMATTING
// ========================================

export function formatEducationPeriod(record) {
  const start = validYear(record.startYear)
  const end = validYear(record.endYear)

  if (start && end && end < start) {
    return 'Study period unavailable'
  }

  if (record.status === 'in-progress') {
    if (end) {
      if (start && start !== end) {
        return `${start} — Expected ${end}`
      }

      return record.type === 'degree'
        ? `Expected graduation: ${end}`
        : `Expected completion: ${end}`
    }

    if (start) {
      return `${start} — Present`
    }
  }

  if (start && end && start !== end) {
    return `${start} — ${end}`
  }

  if (record.status === 'completed' && end) {
    return `Completed ${end}`
  }

  if (start) {
    return `Started ${start}`
  }

  if (end) {
    return `End year: ${end}`
  }

  return 'Study period not provided'
}

// ========================================
// EDUCATION ICON RESOLVER
// ========================================

export function resolveEducationIcon(record) {
  const subject =
    `${record.qualification || ''} ${record.fieldOfStudy || ''}`

  if (/\bcloud\b/i.test(subject)) {
    return 'cloud'
  }

  if (/\b(english|languages?)\b/i.test(subject)) {
    return 'languages'
  }

  if (record.type === 'degree') {
    return 'graduation'
  }

  if (record.type === 'school') {
    return 'school'
  }

  return 'award'
}

// ========================================
// SAFE LEGACY DISPLAY ENRICHMENT
// ========================================

export function resolveLegacyEducationDetails(
  record,
  legacyMap = EDUCATION_LEGACY_DETAIL_MAP
) {
  if (
    !record ||
    typeof record.id !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(record.id) ||
    !Object.hasOwn(legacyMap, record.id)
  ) {
    return null
  }

  const sourceId = legacyMap[record.id]

  if (!Object.hasOwn(legacyLinks, sourceId)) {
    return null
  }

  const definition = legacyLinks[sourceId]

  const source = legacyEducation.find(
    item => item.id === sourceId
  )

  if (!source) return null

  const credential = definition.credentialId
    ? legacyQualifications.find(
        item => item.id === definition.credentialId
      )
    : null

  const institution =
    source.institution || credential?.issuer

  // Never overwrite newly edited academic details
  // with outdated static information.

  if (
    record.qualification !== source.qualification ||
    record.institution !== institution ||
    record.type !== definition.type ||
    record.status !== definition.status ||
    record.endYear !== definition.endYear
  ) {
    return null
  }

  return {
    source,
    credential,
  }
}

// ========================================
// EDUCATION CONTENT ADAPTER
// ========================================

export function adaptEducationContent(
  items,
  legacyMap = EDUCATION_LEGACY_DETAIL_MAP
) {
  const timeline = []
  const qualifications = []

  for (const record of items || []) {
    if (!record) continue

    // Public content must never include draft
    // or archived education records.

    if (
      record.publicationStatus != null &&
      record.publicationStatus !== 'published'
    ) {
      continue
    }

    const type = label(
      typeLabels,
      record.type,
      'Other'
    )

    const status = label(
      statusLabels,
      record.status,
      'Status unavailable'
    )

    const legacy = resolveLegacyEducationDetails(
      record,
      legacyMap
    )

    const icon =
      legacy?.source.icon ||
      resolveEducationIcon(record)

    const highlights = [
      ...new Set(
        (Array.isArray(record.achievements)
          ? record.achievements
          : [])
          .filter(Boolean)
      ),
    ]

    const credentialUrl = getSafeCredentialUrl(
      record.credentialUrl
    )

    const grade = record.grade || ''

    const start = validYear(record.startYear)
    const end = validYear(record.endYear)

    const period =
      legacy && record.startYear == null
        ? legacy.source.period
        : formatEducationPeriod(record)

    // ====================================
    // EDUCATION TIMELINE
    // ====================================

    timeline.push({
      id: record.id,

      source: 'api',

      icon,

      qualification: record.qualification,

      institution: record.institution,

      period,

      status,

      type,

      fieldOfStudy: record.fieldOfStudy || '',

      grade,

      description: record.description || '',

      highlights,

      credentialUrl,
    })

    // ====================================
    // COMPLETED QUALIFICATION CARDS
    // ====================================

    if (record.status === 'completed') {
      const legacyCredential = legacy?.credential

      const validCompletion =
        end && (!start || end >= start)

      const date = validCompletion
        ? legacyCredential?.date || String(end)
        : 'Completion year not provided'

      let qualificationType = type

      if (
        legacyCredential?.type === 'Diploma' &&
        record.type === 'diploma'
      ) {
        qualificationType = 'Diploma'
      }

      // Preserve the original Advanced Level badge
      // only while the recorded academic grade matches.

      if (
        legacyCredential?.type === '3 A Passes' &&
        grade === '3 A Passes'
      ) {
        qualificationType = '3 A Passes'
      }

      qualifications.push({
        id: record.id,

        source: 'api',

        icon:
          legacyCredential?.icon ||
          (icon === 'school' ? 'award' : icon),

        title:
          legacyCredential?.title ||
          record.qualification,

        issuer: record.institution,

        date,

        type: qualificationType,

        grade,

        credentialUrl,
      })
    }
  }

  return {
    timeline,
    qualifications,
  }
}