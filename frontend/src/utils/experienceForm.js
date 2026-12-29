import {
  createSkillForm,
  buildSkillPayload,
  getSafeSkillUrl,
  formatSkillLabel,
} from './skillForm.js'

const DATE_FIELDS = new Set([
  'startDate',
  'endDate',
  'isCurrent',
])

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i

const FIELD_LABELS = {
  company: 'Company name',
  role: 'Job title',
  employmentType: 'Employment type',
  workMode: 'Work mode',
  location: 'Location',
  startDate: 'Start date',
  endDate: 'End date',
  isCurrent: 'I currently work here',
  description: 'Description',
  responsibilities: 'Responsibilities',
  achievements: 'Achievements',
  technologies: 'Technologies',
  companyWebsite: 'Company website',
  companyLogo: 'Company logo',
  relatedProjects: 'Related project IDs',
  featured: 'Featured experience',
  displayOrder: 'Display order',
}

export function getExperienceFieldLabel(name) {
  return (
    FIELD_LABELS[name] ||
    formatSkillLabel(name)
  )
}

export function isCalendarDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  )

  if (!Number.isFinite(date.getTime())) {
    return false
  }

  return (
    date.toISOString().slice(0, 10) === value
  )
}

export function toExperienceDateInput(value) {
  if (!value) return ''

  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return isCalendarDate(value)
      ? value
      : ''
  }

  const date = new Date(value)

  if (!Number.isFinite(date.getTime())) {
    return ''
  }

  return date.toISOString().slice(0, 10)
}

function normalizeRecord(record) {
  if (!record) {
    return null
  }

  return {
    ...record,

    relatedProjects:
      Array.isArray(record.relatedProjects)
        ? record.relatedProjects
            .map((project) =>
              typeof project === 'string'
                ? project
                : project?._id || project?.id || ''
            )
            .filter(Boolean)
        : [],
  }
}

export function createExperienceForm(
  fields,
  record = null
) {
  const normalized = normalizeRecord(record)

  const values = createSkillForm(
    fields,
    normalized
  )

  values.startDate =
    toExperienceDateInput(record?.startDate)

  values.endDate =
    toExperienceDateInput(record?.endDate)

  values.isCurrent = record
    ? record.isCurrent === true
    : true

  const logoField = fields.find(
    (field) =>
      field.name === 'companyLogo' &&
      field.kind === 'media-url'
  )

  if (logoField) {
    const logo = record?.companyLogo

    values.companyLogo =
      typeof logo === 'string'
        ? logo
        : logo?.url || ''
  }

  return values
}

export function validateExperienceDates(values) {
  const errors = {}

  if (
    !values.startDate ||
    !isCalendarDate(values.startDate)
  ) {
    errors.startDate =
      'Enter a valid start date.'
  }

  if (typeof values.isCurrent !== 'boolean') {
    errors.isCurrent =
      'Select the current employment status.'
  }

  if (values.isCurrent === true) {
    if (values.endDate) {
      errors.endDate =
        'Current employment cannot have an end date.'
    }

  } else if (!values.endDate) {
    errors.endDate =
      'Completed employment requires an end date.'

  } else if (!isCalendarDate(values.endDate)) {
    errors.endDate =
      'Enter a valid end date.'
  }

  if (
    !errors.startDate &&
    !errors.endDate &&
    values.endDate &&
    values.endDate < values.startDate
  ) {
    errors.endDate =
      'End date cannot be earlier than start date.'
  }

  return errors
}

export function buildExperiencePayload(
  fields,
  values,
  original = null
) {
  const normalized = normalizeRecord(original)

  const editing = original !== null

  const logoField = fields.find(
  (field) =>
    field.name === 'companyLogo' &&
    field.kind === 'media-url'
)

const ordinaryFields = fields.filter(
  (field) =>
    !DATE_FIELDS.has(field.name) &&
    field !== logoField
)

  const result = buildSkillPayload(
    ordinaryFields,
    values,
    normalized
  )

  const payload = {
    ...result.payload,
  }

  const errors = {
    ...result.errors,

    ...validateExperienceDates(values),
  }

  // The ordinary-field helper may report no changes
  // when only employment dates were edited.

  delete errors.form

  const initialValues = editing
    ? createExperienceForm(fields, original)
    : null

    if (logoField) {
  const logoUrl = String(
    values.companyLogo || ''
  ).trim()

  const logoChanged =
    !editing ||
    values.companyLogo !== initialValues.companyLogo

  if (logoChanged) {
    if (!logoUrl) {
      if (editing || logoField.required) {
        if (logoField.acceptsNull) {
          payload.companyLogo = null
        } else {
          errors.companyLogo =
            'The company logo cannot be cleared.'
        }
      }

    } else if (!getSafeSkillUrl(logoUrl)) {
      errors.companyLogo =
        'Enter a valid HTTP or HTTPS image URL.'

    } else {
      payload.companyLogo = {
        url: logoUrl,
      }
    }
  }
}

  const datesChanged =
    !editing ||
    [...DATE_FIELDS].some(
      (field) =>
        values[field] !== initialValues?.[field]
    )

  if (
    datesChanged &&
    !errors.startDate &&
    !errors.endDate &&
    !errors.isCurrent
  ) {
    payload.startDate = values.startDate

    payload.isCurrent = values.isCurrent

    const endDateField = fields.find(
      (field) => field.name === 'endDate'
    )

    if (values.isCurrent) {
      if (endDateField?.acceptsNull) {
        payload.endDate = null

      } else if (editing) {
        errors.endDate =
          'The existing end date cannot be cleared.'
      }

    } else {
      payload.endDate = values.endDate
    }
  }

  if (Array.isArray(payload.relatedProjects)) {
    const ids = payload.relatedProjects.map(
      (id) => id.toLowerCase()
    )

    if (
      ids.some(
        (id) => !OBJECT_ID_PATTERN.test(id)
      )
    ) {
      errors.relatedProjects =
        'Enter valid 24-character MongoDB project IDs.'

    } else if (new Set(ids).size !== ids.length) {
      errors.relatedProjects =
        'Duplicate project IDs are not allowed.'

    } else {
      payload.relatedProjects = ids
    }
  }

  if (
    payload.companyWebsite &&
    !getSafeSkillUrl(payload.companyWebsite)
  ) {
    errors.companyWebsite =
      'Enter a valid HTTP or HTTPS website URL.'
  }

  if (
    editing &&
    Object.keys(payload).length === 0 &&
    Object.keys(errors).length === 0
  ) {
    errors.form =
      'No changes to save.'
  }

  return {
    payload,
    errors,
  }
}

export function buildExperienceQuery(
  state,
  options
) {
  const params = {
    page:
      Number.isInteger(state.page) &&
      state.page > 0
        ? state.page
        : 1,

    limit: 10,
  }

  const search = String(
    state.search || ''
  )
    .trim()
    .slice(
      0,
      options.searchMaxLength || 100
    )

  if (search) {
    params.search = search
  }

  const filters = [
    ['employmentType', options.employmentTypes],

    ['workMode', options.workModes],

    [
      'publicationStatus',
      options.publicationStatuses,
    ],

    ['sort', options.sorts],
  ]

  for (const [key, allowed] of filters) {
    if (allowed?.includes(state[key])) {
      params[key] = state[key]
    }
  }

  if (
    options.currentSupported &&
    ['true', 'false'].includes(state.isCurrent)
  ) {
    params.isCurrent = state.isCurrent
  }

  if (
    options.featuredSupported &&
    ['true', 'false'].includes(state.featured)
  ) {
    params.featured = state.featured
  }

  return params
}

export function formatExperienceDate(value) {
  const date = toExperienceDateInput(value)

  if (!date) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(
    new Date(`${date}T00:00:00.000Z`)
  )
}

export function formatExperienceRange(record) {
  const start =
    formatExperienceDate(record.startDate)

  const end = record.isCurrent
    ? 'Present'
    : formatExperienceDate(record.endDate)

  return `${start} – ${end}`
}