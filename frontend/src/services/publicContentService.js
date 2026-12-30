import {
  adaptPublicData,
} from '../utils/publicContentAdapters.js'

import {
  createPublicContentCache,
} from '../utils/publicContentCache.js'

import {
  loadProjectCatalog,
  ProjectCatalogError,
} from '../utils/projectCatalog.js'

import {
  loadEducationCatalog,
  EducationCatalogError,
} from '../utils/educationCatalog.js'

// ========================================
// STANDARD PUBLIC API ERROR
// ========================================

export class PublicContentError extends Error {
  constructor(kind, message, status = null) {
    super(message)

    this.name = 'PublicContentError'
    this.kind = kind
    this.status = status
  }
}

const queryError = () =>
  new PublicContentError(
    'query',
    'Invalid public content query.'
  )

// ========================================
// PUBLIC ENDPOINT ALLOWLIST
// ========================================

const listFields = {
  page: 'page',
  limit: 'limit',
  search: 'search',
  sort: 'sort',
}

const resources = {

    educationCatalog: {

    path: 'catalog:educations',

    fields: {},
  },

  projectCatalog: {
    path: 'catalog:projects',

    fields: {},
  },

  projects: {
    path: '/projects',

    defaults: {
      page: 1,

      limit: 12,
    },

    fields: {
      ...listFields,
      category: 'token',
      status: 'token',
      featured: 'boolean',
    },

    sorts: [
      'display-order',
      'newest',
      'oldest',
      'title-asc',
      'title-desc',
    ],
  },

  featuredProjects: {
    path: '/projects/featured',

    defaults: {
      limit: 6,
    },

    fields: {
      limit: 'featuredLimit',
    },
  },

  project: {
    path: '/projects',

    fields: {
      slug: 'slug',
    },
  },

  skills: {
    path: '/skills',

    defaults: {
      page: 1,
      limit: 12,
    },

    fields: {
      ...listFields,
      category: 'token',
      level: 'token',
    },

    sorts: [
      'display-order',
      'newest',
      'oldest',
    ],
  },

  groupedSkills: {
    path: '/skills/grouped',

    fields: {
      featured: 'boolean',
    },
  },

  experiences: {
    path: '/experiences',

    defaults: {
      page: 1,
      limit: 12,
    },

    fields: {
      ...listFields,
      employmentType: 'token',
      isCurrent: 'boolean',
    },

    sorts: [
      'display-order',
      'newest',
      'oldest',
    ],
  },

  educations: {
    path: '/educations',

    defaults: {
      page: 1,
      limit: 12,
    },

    fields: {
      ...listFields,
      type: 'token',
      status: 'token',
    },

    sorts: [
      'display-order',
      'newest',
      'oldest',
    ],
  },
}




// ========================================
// PARAMETER VALIDATION
// ========================================

function numberParam(value, max) {
  if (
    typeof value !== 'number'
    && !(
      typeof value === 'string'
      && /^\d+$/.test(value)
    )
  ) {
    throw queryError()
  }

  const result = Number(value)

  if (
    !Number.isSafeInteger(result)
    || result < 1
    || result > max
  ) {
    throw queryError()
  }

  return result
}

function normalize(value, kind, config) {
  if (kind === 'page') {
    return numberParam(value, 10000)
  }

  if (kind === 'limit') {
    return numberParam(value, 50)
  }

  if (kind === 'featuredLimit') {
    return numberParam(value, 12)
  }

  if (kind === 'boolean') {
    if (value === true || value === 'true') {
      return true
    }

    if (value === false || value === 'false') {
      return false
    }

    throw queryError()
  }

  if (typeof value !== 'string') {
    throw queryError()
  }

  const raw = value.trim()

  if (
    kind === 'search'
    && raw.length <= 100
  ) {
    return raw
  }

  if (
    kind === 'sort'
    && config.sorts.includes(raw)
  ) {
    return raw
  }

  if (
    kind === 'token'
    && /^[a-z0-9-]{1,80}$/.test(raw)
  ) {
    return raw
  }

  if (
    kind === 'slug'
    && raw.length <= 180
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw)
    && raw !== 'featured'
  ) {
    return raw
  }

  throw queryError()
}

// ========================================
// BUILD CANONICAL REQUEST
// ========================================

export function buildPublicRequest(
  resource,
  input = {}
) {
  if (
    !Object.hasOwn(resources, resource)
    || !input
    || typeof input !== 'object'
    || Array.isArray(input)
  ) {
    throw queryError()
  }

  const config = resources[resource]

  const parameters = {
    ...config.defaults,
  }

  for (const [name, value] of Object.entries(
    input
  )) {
    if (!Object.hasOwn(config.fields, name)) {
      throw queryError()
    }

    if (
      value === undefined
      || value === null
      || value === ''
    ) {
      continue
    }

    const normalized = normalize(
      value,
      config.fields[name],
      config
    )

    if (normalized !== '') {
      parameters[name] = normalized
    }
  }

  // Stable query ordering prevents equivalent
  // requests from creating duplicate cache entries.
  const params = Object.fromEntries(
    Object.entries(parameters)
      .sort(([a], [b]) => a.localeCompare(b))
  )

  let path = config.path

  const query = new URLSearchParams()

  if (resource === 'project') {
    if (!params.slug) {
      throw queryError()
    }

    path += '/' + encodeURIComponent(params.slug)

  } else {
    for (const [name, value] of Object.entries(
      params
    )) {
      query.set(name, String(value))
    }
  }

  const search = query.toString()

  return {
    resource,
    params,

    key: path + (search ? '?' + search : ''),
  }
}

// ========================================
// API BASE URL VALIDATION
// ========================================

function normalizeBaseUrl(value) {
  try {
    const url = new URL(value)

    if (
      !['http:', 'https:'].includes(url.protocol)
      || url.username
      || url.password
      || url.search
      || url.hash
      || !url.pathname
        .replace(/\/+$/, '')
        .endsWith('/api')
    ) {
      throw new Error()
    }

    return url.href.replace(/\/+$/, '')

  } catch {
    throw new PublicContentError(
      'config',
      'The public API URL is not configured correctly.'
    )
  }
}

// ========================================
// SAFE HTTP ERROR MESSAGES
// ========================================

function httpError(status) {
  if (status === 404) {
    return new PublicContentError(
      'not-found',
      'This content is not available.',
      status
    )
  }

  if (status === 429) {
    return new PublicContentError(
      'rate-limit',
      'Too many requests. Please try again shortly.',
      status
    )
  }

  if (status >= 500) {
    return new PublicContentError(
      'server',
      'The content service is temporarily unavailable.',
      status
    )
  }

  return new PublicContentError(
    'request',
    'The public content request could not be completed.',
    status
  )
}

// ========================================
// PUBLIC SERVICE FACTORY
// ========================================

export function createPublicContentService({
  baseUrl =
    import.meta.env?.VITE_API_URL
    || (
      import.meta.env?.DEV
        ? 'http://localhost:5000/api'
        : ''
    ),

  fetchImpl = globalThis.fetch,

  cache = createPublicContentCache(),

  timeoutMs = 10000,
} = {}) {

  async function fetchData(request, signal) {
    const url =
      normalizeBaseUrl(baseUrl) + request.key

    const controller = new AbortController()

    let timedOut = false

    const abort = () => controller.abort()

    signal.addEventListener(
      'abort',
      abort,
      { once: true }
    )

    if (signal.aborted) {
      abort()
    }

    const timer = setTimeout(() => {
      timedOut = true

      abort()
    }, timeoutMs)

    try {
      const response = await fetchImpl(url, {
        method: 'GET',

        headers: {
          Accept: 'application/json',
        },

        credentials: 'omit',

        cache: 'no-store',

        redirect: 'error',

        signal: controller.signal,
      })

      if (!response.ok) {
        throw httpError(response.status)
      }

      const contentType =
        response.headers.get('content-type')
        || ''

      if (
        !/application\/json|\+json/i.test(
          contentType
        )
      ) {
        throw new PublicContentError(
          'format',
          'The public API returned an invalid response.'
        )
      }

      let body

      try {
        body = await response.json()

      } catch {
        throw new PublicContentError(
          'format',
          'The public API returned invalid JSON.'
        )
      }

      if (
        body?.success !== true
        || !Object.hasOwn(body, 'data')
      ) {
        throw new PublicContentError(
          'format',
          'The public API returned an invalid response.'
        )
      }

      try {
        return adaptPublicData(
          request.resource,
          body.data
        )

      } catch {
        throw new PublicContentError(
          'format',
          'The public content could not be validated.'
        )
      }

    } catch (error) {
      if (signal.aborted) {
        throw new PublicContentError(
          'cancelled',
          'The content request was cancelled.'
        )
      }

      if (timedOut) {
        throw new PublicContentError(
          'timeout',
          'The content request timed out. Please retry.'
        )
      }

      if (error instanceof PublicContentError) {
        throw error
      }

      throw new PublicContentError(
        'network',
        'Unable to connect to the content service.'
      )

    } finally {
      clearTimeout(timer)

      signal.removeEventListener(
        'abort',
        abort
      )
    }
  }

  const cacheKey = (request) =>
    String(baseUrl) + '|' + request.key

  // ======================================
  // READ PUBLIC DATA
  // ======================================

  function get(resource, params = {}) {
  const request = buildPublicRequest(
    resource,
    params
  )

  return cache.get(
    cacheKey(request),
    async (signal) => {

            if (resource === 'educationCatalog') {

        try {

          return await loadEducationCatalog(

            (pageParams) =>

              fetchData(

                buildPublicRequest(

                  'educations',

                  pageParams
                ),

                signal
              )
          )

        } catch (error) {

          if (error instanceof EducationCatalogError) {

            throw new PublicContentError(

              'format',

              error.message
            )
          }

          throw error
        }
      }

      if (resource === 'projectCatalog') {
        try {
          return await loadProjectCatalog(
            (pageParams) =>
              fetchData(
                buildPublicRequest(
                  'projects',
                  pageParams
                ),
                signal
              )
          )
        } catch (error) {
          if (error instanceof ProjectCatalogError) {
            throw new PublicContentError(
              'format',
              error.message
            )
          }

          throw error
        }
      }

      return fetchData(request, signal)
    }
  )
}

  return {
    get,

    isFresh: (resource, params = {}) =>
      cache.isFresh(
        cacheKey(
          buildPublicRequest(resource, params)
        )
      ),

    evict: (resource, params = {}) =>
      cache.evict(
        cacheKey(
          buildPublicRequest(resource, params)
        )
      ),

    invalidate: (resource, params = {}) =>
      cache.invalidate(
        cacheKey(
          buildPublicRequest(resource, params)
        )
      ),

    clear: () => cache.clear(),
  }
}

export const publicContentService =
  createPublicContentService()