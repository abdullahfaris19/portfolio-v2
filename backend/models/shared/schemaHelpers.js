import { CONTENT_STATUS } from '../../constants/modelConstants.js'

// ========================================
// URL VALIDATION
// ========================================

export function isValidHttpUrl(value) {
  if (!value) return true

  try {
    const url = new URL(value)

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

// ========================================
// EMAIL VALIDATION
// ========================================

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value
  )
}

// ========================================
// SLUG GENERATION
// ========================================

export function createSlug(value = '') {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// ========================================
// URL FIELD
// ========================================

export function urlField() {
  return {
    type: String,
    trim: true,
    maxlength: 2048,
    default: '',
    validate: {
      validator: isValidHttpUrl,
      message: 'Please provide a valid HTTP or HTTPS URL.',
    },
  }
}

// ========================================
// DISPLAY ORDER
// ========================================

export function displayOrderField() {
  return {
    type: Number,
    default: 0,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Display order must be an integer.',
    },
  }
}

// ========================================
// PUBLICATION STATUS
// ========================================

export function publicationField() {
  return {
    type: String,
    enum: Object.values(CONTENT_STATUS),
    default: CONTENT_STATUS.DRAFT,
  }
}

// ========================================
// COMMON SCHEMA OPTIONS
// ========================================

export function schemaOptions(collection) {
  return {
    collection,
    timestamps: true,
    strict: 'throw',

    toJSON: {
      virtuals: true,

      transform: (_document, result) => {
        delete result.__v
        return result
      },
    },
  }
}