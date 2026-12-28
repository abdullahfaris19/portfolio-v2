import api from './api'

function parseSession(response) {
  const data = response.data?.data

  if (
    response.data?.success !== true ||
    !data?.user?.id ||
    data.user.role !== 'admin' ||
    !/^[a-fA-F0-9]{64}$/.test(data.csrfToken || '')
  ) {
    throw new Error('Invalid administrator session response.')
  }

  return {
    user: {
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
    },

    csrfToken: data.csrfToken,
  }
}

// POST /api/auth/login
export async function loginAdmin(
  credentials,
  signal
) {
  const response = await api.post(
    '/auth/login',

    {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    },

    {
      withCredentials: true,
      timeout: 20000,
      signal,
    }
  )

  return parseSession(response)
}

// GET /api/auth/me
export async function getAdminSession(signal) {
  const response = await api.get(
    '/auth/me',

    {
      withCredentials: true,
      signal,
    }
  )

  return parseSession(response)
}

// POST /api/auth/logout
export async function logoutAdmin(
  csrfToken,
  signal
) {
  const response = await api.post(
    '/auth/logout',

    {},

    {
      withCredentials: true,

      timeout: 20000,

      signal,

      headers: {
        'X-CSRF-Token': csrfToken,
      },
    }
  )

  if (response.data?.success !== true) {
    throw new Error('Logout could not be confirmed.')
  }

  return response.data
}

export function getAuthErrorStatus(error) {
  return error?.response?.status
}

export function getLoginErrorMessage(error) {
  const status = getAuthErrorStatus(error)

  if (status === 400) {
    return 'Please enter a valid email and password.'
  }

  if (status === 401) {
    return 'Incorrect email or password.'
  }

  if (status === 403) {
    return 'Access denied. Check your connection or account permissions.'
  }

  if (status === 429) {
    return 'Too many login attempts. Please try again later.'
  }

  if (!error?.response) {
    return 'Unable to complete login. Check that the backend is running.'
  }

  return 'Unable to sign in. Please try again.'
}