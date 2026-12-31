// ========================================
// EDUCATION DATA SOURCE
// ========================================

export const USE_API_EDUCATIONS =
  import.meta.env?.VITE_PUBLIC_EDUCATIONS_SOURCE === 'api'

// ========================================
// EXPLICIT LEGACY EDUCATION MAPPING
// ========================================

export const EDUCATION_LEGACY_DETAIL_MAP =
  Object.freeze({
    // Add verified MongoDB IDs after migration.
    '6b35dee775f7c5dc2c53d8ce': 'seusl-degree',
    '6b35dee775f7c5dc2c53d8cf': 'cloud-accounting',
    '6b35dee875f7c5dc2c53d8d0': 'english-diploma',
    '6b35dee875f7c5dc2c53d8d1': 'advanced-level',
  })