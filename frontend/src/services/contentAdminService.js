import api from './api'

const ALLOWED_RESOURCES = [
  'skills',
  'experiences',
  'educations',
]

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i

const CSRF_TOKEN_PATTERN = /^[a-f0-9]{64}$/i

const PUBLICATION_ACTIONS = [
  'publish',
  'draft',
  'archive',
]

function getResourcePath(resource, id) {
  if (!ALLOWED_RESOURCES.includes(resource)) {
    throw new Error('Invalid content resource.')
  }

  const basePath = `/admin/${resource}`

  if (id === undefined) {
    return basePath
  }

  if (
    typeof id !== 'string' ||
    !OBJECT_ID_PATTERN.test(id)
  ) {
    throw new Error('Invalid record identifier.')
  }

  return `${basePath}/${id}`
}

function getMutationHeaders(csrfToken) {
  if (
    typeof csrfToken !== 'string' ||
    !CSRF_TOKEN_PATTERN.test(csrfToken)
  ) {
    throw new Error(
      'Administrator session unavailable.'
    )
  }

  return {
    'X-CSRF-Token': csrfToken,
  }
}

function extractData(response) {
  if (
    response?.data?.success !== true ||
    response.data.data === undefined ||
    response.data.data === null
  ) {
    throw new Error(
      'Invalid content API response.'
    )
  }

  return response.data.data
}

export async function listAdminContent(
  resource,
  params,
  signal
) {
  const response = await api.get(
    getResourcePath(resource),
    {
      params,

      withCredentials: true,

      signal,

      timeout: 20000,
    }
  )

  const data = extractData(response)

  if (
    !Array.isArray(data.items) ||
    !data.pagination
  ) {
    throw new Error(
      'Invalid content list response.'
    )
  }

  return data
}

export async function getAdminContent(
  resource,
  id,
  signal
) {
  const response = await api.get(
    getResourcePath(resource, id),
    {
      withCredentials: true,

      signal,
    }
  )

  return extractData(response)
}

export async function createAdminContent(
  resource,
  payload,
  csrfToken,
  signal
) {
  const response = await api.post(
    getResourcePath(resource),

    payload,

    {
      headers:
        getMutationHeaders(csrfToken),

      withCredentials: true,

      signal,
    }
  )

  return extractData(response)
}

export async function updateAdminContent(
  resource,
  id,
  payload,
  csrfToken,
  signal
) {
  const response = await api.patch(
    getResourcePath(resource, id),

    payload,

    {
      headers:
        getMutationHeaders(csrfToken),

      withCredentials: true,

      signal,
    }
  )

  return extractData(response)
}

export async function changeContentPublication(
  resource,
  id,
  action,
  csrfToken,
  signal
) {
  if (!PUBLICATION_ACTIONS.includes(action)) {
    throw new Error(
      'Invalid publication action.'
    )
  }

  const path = getResourcePath(resource, id)

  const response = await api.patch(
    `${path}/${action}`,

    undefined,

    {
      headers:
        getMutationHeaders(csrfToken),

      withCredentials: true,

      signal,
    }
  )

  return extractData(response)
}

export async function deleteAdminContent(
  resource,
  id,
  csrfToken,
  signal
) {
  const response = await api.delete(
    getResourcePath(resource, id),

    {
      headers:
        getMutationHeaders(csrfToken),

      withCredentials: true,

      signal,
    }
  )

  return extractData(response)
}

export function isUncertainContentWrite(error) {
  const status = error?.response?.status

  return (
    !Number.isInteger(status) ||
    status >= 500
  )
}

export function getContentError(error) {
  const status = error?.response?.status

  switch (status) {
    case 400: {
      const errors =
        error.response?.data?.errors

      if (Array.isArray(errors) && errors.length) {
        return errors
          .slice(0, 3)
          .map((issue) =>
            `${issue.field || 'Field'}: ${issue.message || 'Invalid value'}`
          )
          .join(' | ')
      }

      return 'Please check the information you entered.'
    }

    case 401:
      return 'Your administrator session has expired.'

    case 403:
      return 'You do not have permission to perform this operation.'

    case 404:
      return 'This record could not be found.'

    case 409:
      return 'A conflicting record already exists, or this operation is not allowed.'

    case 429:
      return 'Too many requests. Please wait before retrying.'

    default:
      return 'The operation could not be confirmed. Please check your connection and refresh.'
  }
}