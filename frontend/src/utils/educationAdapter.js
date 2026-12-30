import {
  safePublicUrl,
} from './publicContentAdapters.js'

// ======================================
// EDUCATION TYPE LABELS
// ======================================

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

// ======================================
// VALIDATION HELPERS
// ======================================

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

// ======================================
// SAFE CREDENTIAL URL
// ======================================

export function getSafeCredentialUrl(value) {
  const url = safePublicUrl(value)

  return url.startsWith('https://')
    ? url
    : null
}

// ======================================
// EDUCATION PERIOD FORMATTING
// ======================================

export function formatEducationPeriod(record) {

  const start = validYear(record.startYear)

  const end = validYear(record.endYear)

  // Invalid chronological order

  if (start && end && end < start) {
    return 'Study period unavailable'
  }

  // Current education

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

  // Completed or paused education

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

// ======================================
// EDUCATION ICON RESOLVER
// ======================================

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

// ======================================
// EDUCATION CONTENT ADAPTER
// ======================================

export function adaptEducationContent(items) {

  const timeline = []

  const qualifications = []

  for (const record of items || []) {

    const type =
      label(typeLabels, record.type, 'Other')

    const status =
      label(
        statusLabels,
        record.status,
        'Status unavailable'
      )

    const icon =
      resolveEducationIcon(record)

    const highlights = [
      ...new Set(
        (record.achievements || [])
          .filter(Boolean)
      ),
    ]

    const credentialUrl =
      getSafeCredentialUrl(
        record.credentialUrl
      )

    const grade =
      record.grade || ''

    // All published records belong
    // in the education timeline.

    timeline.push({

      id: record.id,

      source: 'api',

      icon,

      qualification: record.qualification,

      institution: record.institution,

      period:
        formatEducationPeriod(record),

      status,

      type,

      fieldOfStudy:
        record.fieldOfStudy || '',

      grade,

      description:
        record.description || '',

      highlights,

      credentialUrl,
    })

    // Qualifications display completed
    // education records only.

    if (record.status === 'completed') {

      const end =
        validYear(record.endYear)

      const start =
        validYear(record.startYear)

      qualifications.push({

        id: record.id,

        source: 'api',

        icon:
          icon === 'school'
            ? 'award'
            : icon,

        title:
          record.qualification,

        issuer:
          record.institution,

        date:
          end && (!start || end >= start)
            ? String(end)
            : 'Completion year not provided',

        type,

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