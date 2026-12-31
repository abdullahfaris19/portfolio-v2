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

export const EXPERIENCE_LEGACY_DETAIL_MAP =
  Object.freeze({

    '6b353570abf1effd8a898cc3': 'big-brains-internship',

    // Add an explicit mapping after migrating
    // the real Big Brains internship to MongoDB.
    //
    // 'mongodb-experience-id': 'big-brains-internship',

  })