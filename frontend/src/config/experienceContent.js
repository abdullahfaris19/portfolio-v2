// ======================================
// EXPERIENCE DATA SOURCE
// ======================================

export const USE_API_EXPERIENCES =
  import.meta.env.VITE_PUBLIC_EXPERIENCES_SOURCE === 'api'

// ======================================
// RELATED PROJECT CASE STUDIES
// ======================================

export const LINK_API_EXPERIENCE_PROJECTS =
  import.meta.env.VITE_PUBLIC_PROJECTS_SOURCE === 'api'

// ======================================
// OPTIONAL LEGACY EXPERIENCE DETAILS
// ======================================

export const EXPERIENCE_LEGACY_DETAIL_MAP = Object.freeze({
  'YOUR_ACTUAL_EXPERIENCE_ID': 'big-brains-internship',
})