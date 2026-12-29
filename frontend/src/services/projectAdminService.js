import api from './api'

const ENDPOINT = '/admin/projects'

function validateId(id) {
  if (
    typeof id !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(id)
  ) {
    throw new Error('Invalid project ID.')
  }

  return id
}

function requestConfig(signal) {
  return {
    withCredentials: true,
    timeout: 20000,
    signal,
  }
}

function mutationConfig(csrfToken, signal) {
  if (
    typeof csrfToken !== 'string' ||
    !/^[a-f0-9]{64}$/.test(csrfToken)
  ) {
    throw new Error(
      'Your administrator session must be verified again.'
    )
  }

  return {
    ...requestConfig(signal),
    headers: {
      'X-CSRF-Token': csrfToken,
    },
  }
}

function unwrap(response) {
  if (
    response.data?.success !== true ||
    response.data?.data == null
  ) {
    throw new Error('Invalid project API response.')
  }

  return response.data.data
}

// READ: Paginated projects
export async function listAdminProjects(
  {
    page = 1,
    limit = 10,
    search = '',
    category = '',
    publicationStatus = '',
    status = '',
    featured = '',
    sort = 'display-order',
  } = {},
  signal
) {
  const params = {
    page,
    limit,
    sort,
  }

  if (search.trim()) {
    params.search = search.trim()
  }

  if (category) params.category = category

  if (publicationStatus) {
    params.publicationStatus = publicationStatus
  }

  if (status) params.status = status

  if (featured === 'true' || featured === 'false') {
    params.featured = featured
  }

  const response = await api.get(
    ENDPOINT,
    {
      ...requestConfig(signal),
      params,
    }
  )

  const data = unwrap(response)

  if (
    !Array.isArray(data.projects) ||
    !data.pagination
  ) {
    throw new Error('Invalid project listing.')
  }

  return data
}

// READ: Individual project
export async function getAdminProject(id, signal) {
  const response = await api.get(
    `${ENDPOINT}/${validateId(id)}`,
    requestConfig(signal)
  )

  return unwrap(response)
}

// CREATE
export async function createAdminProject(
  payload,
  csrfToken,
  signal
) {
  const response = await api.post(
    ENDPOINT,
    payload,
    mutationConfig(csrfToken, signal)
  )

  return unwrap(response)
}

// UPDATE
export async function updateAdminProject(
  id,
  changes,
  csrfToken,
  signal
) {
  const response = await api.patch(
    `${ENDPOINT}/${validateId(id)}`,
    changes,
    mutationConfig(csrfToken, signal)
  )

  return unwrap(response)
}

// PUBLICATION WORKFLOW
export async function changeProjectPublication(
  id,
  action,
  csrfToken,
  signal
) {
  if (
    !['publish', 'archive', 'draft'].includes(action)
  ) {
    throw new Error('Invalid publication action.')
  }

  const response = await api.patch(
    `${ENDPOINT}/${validateId(id)}/${action}`,
    {},
    mutationConfig(csrfToken, signal)
  )

  return unwrap(response)
}

// DELETE
export async function deleteAdminProject(
  id,
  csrfToken,
  signal
) {
  const response = await api.delete(
    `${ENDPOINT}/${validateId(id)}`,
    mutationConfig(csrfToken, signal)
  )

  return unwrap(response)
}

// SAFE ERROR HANDLING
export function getProjectError(error) {
  const status = error.response?.status

  if (status === 401) {
    return 'Your administrator session has expired.'
  }

  if (status === 403) {
    return 'Permission denied. Verify your session and try again.'
  }

  if (status === 429) {
    return 'Too many requests. Please wait before trying again.'
  }

  if ([400, 404, 409, 413, 422].includes(status)) {
    const response = error.response?.data

    const message =
      typeof response?.message === 'string'
        ? response.message
        : 'The request could not be completed.'

    const details = Array.isArray(response?.errors)
      ? response.errors
          .filter(item => typeof item?.message === 'string')
          .slice(0, 8)
          .map(item =>
            `${item.field || 'Field'}: ${item.message}`
          )
      : []

    return [message, ...details].join('\n')
  }

  return (
    'Unable to confirm the operation. ' +
    'Check the project list before submitting again.'
  )
}