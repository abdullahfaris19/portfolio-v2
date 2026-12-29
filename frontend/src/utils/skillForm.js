const FIELD_LABELS = {
  name: 'Skill name',
  slug: 'URL slug',
  category: 'Category',
  level: 'Proficiency level',
  description: 'Description',
  icon: 'Icon',
  iconName: 'Icon name',
  iconUrl: 'Icon URL',
  color: 'Technology color',
  featured: 'Featured skill',
  displayOrder: 'Display order',
}

export function formatSkillLabel(value) {
  return String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    )
}

export function getSkillFieldLabel(name) {
  return (
    FIELD_LABELS[name] ||
    formatSkillLabel(name)
  )
}

export function getSafeSkillUrl(value) {
  if (typeof value !== 'string' || !value) {
    return ''
  }

  try {
    const url = new URL(value)

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return ''
    }

    return url.href

  } catch {
    return ''
  }
}

export function getSkillColor(value) {
  if (
    typeof value === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value)
  ) {
    return value
  }

  return '#60a5fa'
}

export function createSkillForm(
  fields,
  record = null
) {
  return Object.fromEntries(
    fields.map((field) => {
      const value =
        record?.[field.name] ??
        field.default

      if (field.kind === 'boolean') {
        return [
          field.name,
          value === true,
        ]
      }

      if (field.kind === 'string-array') {
        return [
          field.name,

          Array.isArray(value)
            ? value.join('\n')
            : '',
        ]
      }

      return [
        field.name,

        value === undefined || value === null
          ? ''
          : String(value),
      ]
    })
  )
}

function normalizeField(
  field,
  rawValue,
  editing
) {
  const label =
    getSkillFieldLabel(field.name)

  if (field.kind === 'boolean') {
    return {
      value: rawValue === true,
    }
  }

  const text =
    String(rawValue ?? '').trim()

  if (field.kind === 'string-array') {
    const values = text
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean)

    if (
      field.minItems !== undefined &&
      values.length < field.minItems
    ) {
      return {
        error:
          `${label} requires at least ${field.minItems} items.`,
      }
    }

    if (
      field.maxItems !== undefined &&
      values.length > field.maxItems
    ) {
      return {
        error:
          `${label} allows a maximum of ${field.maxItems} items.`,
      }
    }

    if (
      field.itemMaxLength !== undefined &&
      values.some(
        (value) => value.length > field.itemMaxLength
      )
    ) {
      return {
        error:
          `Each ${label.toLowerCase()} item is too long.`,
      }
    }

    return {
      value: values,
    }
  }

  if (!text) {
    if (field.required) {
      return {
        error: `${label} is required.`,
      }
    }

    if (!editing) {
      return {
        omitted: true,
      }
    }

    if (field.acceptsEmpty) {
      return {
        value: '',
      }
    }

    if (field.acceptsNull) {
      return {
        value: null,
      }
    }

    return {
      error: `${label} cannot be cleared.`,
    }
  }

  if (field.kind === 'select') {
    if (!field.options?.includes(text)) {
      return {
        error: `Select a valid ${label.toLowerCase()}.`,
      }
    }

    return {
      value: text,
    }
  }

  if (field.kind === 'number') {
    const number = Number(text)

    if (
      !Number.isFinite(number) ||
      (field.integer && !Number.isSafeInteger(number))
    ) {
      return {
        error: `${label} must be a valid number.`,
      }
    }

    if (
      field.minimum !== undefined &&
      number < field.minimum
    ) {
      return {
        error: `${label} must be at least ${field.minimum}.`,
      }
    }

    if (
      field.maximum !== undefined &&
      number > field.maximum
    ) {
      return {
        error: `${label} cannot exceed ${field.maximum}.`,
      }
    }

    return {
      value: number,
    }
  }

  const value =
    field.name === 'slug'
      ? text.toLowerCase()
      : text

  if (
    field.minLength !== undefined &&
    value.length < field.minLength
  ) {
    return {
      error:
        `${label} must contain at least ${field.minLength} characters.`,
    }
  }

  if (
    field.maxLength !== undefined &&
    value.length > field.maxLength
  ) {
    return {
      error:
        `${label} cannot exceed ${field.maxLength} characters.`,
    }
  }

  if (field.pattern) {
    let pattern

    try {
      pattern = new RegExp(field.pattern)
    } catch {
      // Server validation remains authoritative.
    }

    if (pattern && !pattern.test(value)) {
      return {
        error: `${label} has an invalid format.`,
      }
    }
  }

  if (
    /url$/i.test(field.name) &&
    !getSafeSkillUrl(value)
  ) {
    return {
      error:
        `${label} must be a valid HTTP or HTTPS URL.`,
    }
  }

  return {
    value,
  }
}

export function buildSkillPayload(
  fields,
  values,
  original = null
) {
  const editing = original !== null

  const initialValues = editing
    ? createSkillForm(fields, original)
    : null

  const payload = {}

  const errors = {}

  for (const field of fields) {
    const name = field.name

    if (
      editing &&
      values[name] === initialValues[name]
    ) {
      continue
    }

    const result = normalizeField(
      field,

      values[name],

      editing
    )

    if (result.error) {
      errors[name] = result.error

    } else if (!result.omitted) {
      payload[name] = result.value
    }
  }

  if (
    editing &&
    Object.keys(payload).length === 0 &&
    Object.keys(errors).length === 0
  ) {
    errors.form = 'No changes to save.'
  }

  return {
    payload,
    errors,
  }
}

export function buildSkillQuery(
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
    ['category', options.categories],
    ['level', options.levels],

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
    options.featuredSupported &&
    ['true', 'false'].includes(state.featured)
  ) {
    params.featured = state.featured
  }

  return params
}