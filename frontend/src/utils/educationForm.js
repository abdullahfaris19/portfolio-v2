const fieldLabels = {
  institution: 'Institution',
  qualification: 'Qualification',
  type: 'Qualification type',
  status: 'Study status',
  fieldOfStudy: 'Field of study',
  startYear: 'Start year',
  endYear: 'End / expected graduation year',
  credentialUrl: 'Credential URL',
  credentialId: 'Credential ID',
  institutionLogo: 'Institution logo URL',
  institutionWebsite: 'Institution website',
  displayOrder: 'Display order',
  publicationStatus: 'Publication status',
  featured: 'Featured qualification',
}

export function formatEducationLabel(value) {
  if (value === undefined || value === null) {
    return ''
  }

  if (value === true || value === 'true') {
    return 'Yes'
  }

  if (value === false || value === 'false') {
    return 'No'
  }

  return String(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    )
}

export function getEducationFieldLabel(name) {
  return fieldLabels[name]
    || formatEducationLabel(name)
}

export function safeEducationUrl(value) {
  if (
    typeof value !== 'string'
    || !value.trim()
  ) {
    return ''
  }

  try {
    const url = new URL(value.trim())

    if (
      !['https:', 'http:'].includes(url.protocol)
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

export function parseEducationYear(value) {
  const text = String(value ?? '').trim()

  if (!text) {
    return null
  }

  if (!/^\d{4}$/.test(text)) {
    throw new Error(
      'Enter a valid four-digit year.'
    )
  }

  const year = Number(text)

  if (
    !Number.isInteger(year)
    || year < 1000
    || year > 9999
  ) {
    throw new Error('Enter a valid year.')
  }

  return year
}

export function formatEducationPeriod(start, end) {
  const startText = start ?? ''
  const endText = end ?? ''

  if (startText && endText) {
    return startText === endText
      ? String(startText)
      : `${startText} – ${endText}`
  }

  return String(
    startText || endText || 'Years not specified'
  )
}

function getRawValue(field, value) {
  if (value === undefined || value === null) {
    return ''
  }

  if (field.kind === 'media-url') {
    return typeof value === 'object'
      ? value.url || ''
      : String(value)
  }

  if (field.kind === 'array') {
    if (!Array.isArray(value)) {
      return String(value)
    }

    return value.map((entry) => {
      if (entry && typeof entry === 'object') {
        return entry._id || entry.id || ''
      }

      return String(entry)
    }).join('\n')
  }

  return String(value)
}

export function createEducationForm(
  fields,
  record = null
) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record
        ? record[field.name]
        : field.defaultValue

      return [
        field.name,
        getRawValue(field, value),
      ]
    })
  )
}

function validateString(field, value) {
  if (
    field.minLength !== undefined
    && value.length < field.minLength
  ) {
    throw new Error(
      `Minimum ${field.minLength} characters required.`
    )
  }

  if (
    field.maxLength !== undefined
    && value.length > field.maxLength
  ) {
    throw new Error(
      `Maximum ${field.maxLength} characters allowed.`
    )
  }

  if (
    field.pattern
    && !new RegExp(field.pattern).test(value)
  ) {
    throw new Error('Invalid field format.')
  }

  if (field.isUrl && !safeEducationUrl(value)) {
    throw new Error('Enter a valid HTTP or HTTPS URL.')
  }

  return value
}

function validateNumber(field, raw) {
  if (
    !/^-?\d+(?:\.\d+)?$/.test(raw)
  ) {
    throw new Error('Enter a valid number.')
  }

  const value = [
    'startYear',
    'endYear',
  ].includes(field.name)
    ? parseEducationYear(raw)
    : Number(raw)

  if (
    !Number.isFinite(value)
    || (field.integer && !Number.isInteger(value))
  ) {
    throw new Error(
      field.integer
        ? 'Enter a whole number.'
        : 'Enter a valid number.'
    )
  }

  if (
    field.minimum !== undefined
    && value < field.minimum
  ) {
    throw new Error(
      `Minimum allowed value is ${field.minimum}.`
    )
  }

  if (
    field.maximum !== undefined
    && value > field.maximum
  ) {
    throw new Error(
      `Maximum allowed value is ${field.maximum}.`
    )
  }

  if (
    field.exclusiveMinimum !== undefined
    && value <= field.exclusiveMinimum
  ) {
    throw new Error(
      `Value must be greater than ${field.exclusiveMinimum}.`
    )
  }

  if (
    field.exclusiveMaximum !== undefined
    && value >= field.exclusiveMaximum
  ) {
    throw new Error(
      `Value must be less than ${field.exclusiveMaximum}.`
    )
  }

  return value
}

function validateArray(field, raw) {
  const values = raw
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean)

  if (
    field.minItems !== undefined
    && values.length < field.minItems
  ) {
    throw new Error(
      `Enter at least ${field.minItems} items.`
    )
  }

  if (
    field.maxItems !== undefined
    && values.length > field.maxItems
  ) {
    throw new Error(
      `Maximum ${field.maxItems} items allowed.`
    )
  }

  for (const value of values) {
    validateString(
      {
        minLength: field.itemMinLength,
        maxLength: field.itemMaxLength,
        pattern: field.itemPattern,
      },
      value
    )
  }

  // Do not silently remove duplicate entries.
  if (new Set(values).size !== values.length) {
    throw new Error(
      'Duplicate entries are not allowed.'
    )
  }

  return values
}

function parseField(field, raw, editing) {
  const value = String(raw ?? '').trim()

  if (!value) {
    if (!editing && !field.required) {
      return undefined
    }

    if (
      field.kind === 'array'
      && field.acceptsEmptyArray
    ) {
      return []
    }

    if (
      field.kind === 'string'
      && field.acceptsEmpty
    ) {
      return ''
    }

    if (editing && field.acceptsNull) {
      return null
    }

    throw new Error(
      editing
        ? 'This field cannot be cleared.'
        : 'This field is required.'
    )
  }

  switch (field.kind) {
    case 'string':
      return validateString(field, value)

    case 'number':
      return validateNumber(field, value)

    case 'boolean':
      if (!['true', 'false'].includes(value)) {
        throw new Error('Select Yes or No.')
      }

      return value === 'true'

    case 'enum': {
      const option = field.options.find(
        (entry) => String(entry) === value
      )

      if (option === undefined) {
        throw new Error('Select a valid option.')
      }

      return option
    }

    case 'array':
      return validateArray(field, value)

    case 'media-url':
      if (!safeEducationUrl(value)) {
        throw new Error(
          'Enter a valid image URL.'
        )
      }

      if (value.length > 2048) {
        throw new Error('Image URL is too long.')
      }

      return { url: value }

    default:
      throw new Error(
        'Unsupported education field.'
      )
  }
}

export function buildEducationPayload(
  fields,
  values,
  original = null
) {
  const editing = original !== null

  const initial = createEducationForm(
    fields,
    original
  )

  const payload = {}
  const errors = {}

  for (const field of fields) {
    const raw = String(
      values[field.name] ?? ''
    ).trim()

    const previous = String(
      initial[field.name] ?? ''
    ).trim()

    if (editing && raw === previous) {
      continue
    }

    try {
      const parsed = parseField(
        field,
        raw,
        editing
      )

      if (parsed !== undefined) {
        payload[field.name] = parsed
      }

    } catch (error) {
      errors[field.name] = error.message
    }
  }

  // Validate the complete year range, even when
  // only one year is being updated.
  let startYear = null
  let endYear = null

  try {
    startYear = parseEducationYear(
      values.startYear
      ?? original?.startYear
    )
  } catch (error) {
    errors.startYear = error.message
  }

  try {
    endYear = parseEducationYear(
      values.endYear
      ?? original?.endYear
    )
  } catch (error) {
    errors.endYear = error.message
  }

  if (
    startYear !== null
    && endYear !== null
    && endYear < startYear
  ) {
    errors.endYear =
      'End year cannot be before start year.'
  }

  if (
    editing
    && Object.keys(payload).length === 0
    && Object.keys(errors).length === 0
  ) {
    errors.form = 'No changes to save.'
  }

  return {
    payload: Object.keys(errors).length
      ? {}
      : payload,

    errors,
  }
}

export function buildEducationQuery(
  filters,
  values,
  page = 1
) {
  const query = {
    page: Number.isInteger(page) && page > 0
      ? Math.min(page, 10000)
      : 1,

    limit: 10,
  }

  for (const [name, field] of Object.entries(
    filters
  )) {
    const value = String(
      values[name] ?? ''
    ).trim()

    if (!value) continue

    if (field.kind === 'search') {
      query[name] = value.slice(
        0,
        field.maxLength || 100
      )
    }

    if (
      field.kind === 'enum'
      && field.options.some(
        (option) => String(option) === value
      )
    ) {
      query[name] = value
    }
  }

  return query
}