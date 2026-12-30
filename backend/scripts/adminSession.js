import 'dotenv/config'

import { getAuthConfig } from '../config/auth.js'

export class DiagnosticAuthError extends Error {
  constructor(message) {
    super(message)
    this.name = 'DiagnosticAuthError'
  }
}

export function requireDiagnosticCredentials() {
  const email = process.env.PORTFOLIO_ADMIN_EMAIL
    ?.trim()
    .toLowerCase()

  const password =
    process.env.PORTFOLIO_ADMIN_PASSWORD

  if (!email || !password) {
    throw new DiagnosticAuthError(
      'Administrator diagnostic credentials are missing.'
    )
  }

  return { email, password }
}

export async function requestJson(
  baseUrl,
  pathname,
  options = {}
) {
  const base = new URL(baseUrl)
  const url = new URL(pathname, base)

  if (
    base.protocol !== 'http:' ||
    !['localhost', '127.0.0.1'].includes(base.hostname) ||
    base.username ||
    base.password ||
    url.origin !== base.origin ||
    !url.pathname.startsWith('/api/')
  ) {
    throw new DiagnosticAuthError(
      'Diagnostics must use the local development API.'
    )
  }

  let response
let body

const headers = new Headers(options.headers || {})

headers.set('Connection', 'close')

try {
  response = await fetch(url, {
    ...options,
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  })

  body = await response.json()
  } catch (error) {
  console.error('-----------------------------------')
  console.error('Local API Diagnostic')
  console.error('-----------------------------------')

  console.error('Method:', options.method || 'GET')
  console.error('Endpoint:', url.pathname)
  console.error('HTTP status:', response?.status ?? 'Unavailable')

  console.error(
    'Content type:',
    response?.headers.get('content-type') || 'Unavailable'
  )

  console.error('Error type:', error.name)

  console.error(
    'Error code:',
    error.cause?.code || error.code || 'Unavailable'
  )

  console.error('-----------------------------------')

  throw new DiagnosticAuthError(
    'Local API request failed or returned non-JSON content.'
  )
}

  return {
    status: response.status,

    headers: response.headers,

    body,
  }
}

export async function createLiveAdminSession(baseUrl) {
  const credentials =
    requireDiagnosticCredentials()

  const config = getAuthConfig()

  const login = await requestJson(
    baseUrl,
    '/api/auth/login',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',

        Origin: config.clientOrigin,
      },

      body: JSON.stringify(credentials),
    }
  )

  if (login.status !== 200) {
    throw new DiagnosticAuthError(
      `Administrator login failed: HTTP ${login.status}`
    )
  }

  const cookieHeader = login.headers
    .getSetCookie()
    .find(value =>
      value.startsWith(config.cookieName + '=')
    )

  const cookie = cookieHeader?.split(';')[0]

  const csrfToken = login.body.data?.csrfToken

  const user = login.body.data?.user

  if (
    !cookie ||
    !/;\s*HttpOnly(?:;|$)/i.test(cookieHeader) ||
    !/^[a-f0-9]{64}$/.test(csrfToken || '') ||
    user?.role !== 'admin'
  ) {
    throw new DiagnosticAuthError(
      'Administrator authentication response is incomplete.'
    )
  }

  const headers = {
    Cookie: cookie,

    Origin: config.clientOrigin,

    'X-CSRF-Token': csrfToken,
  }

  return {
    headers,

    user,

    logout: () => requestJson(
      baseUrl,
      '/api/auth/logout',
      {
        method: 'POST',

        headers,
      }
    ),
  }
}

export async function closeLiveAdminSession(session) {
  if (!session) return

  const response = await session.logout()

  if (response.status !== 200) {
    throw new DiagnosticAuthError(
      `Diagnostic logout failed: HTTP ${response.status}`
    )
  }

  console.log('[PASS] Diagnostic session logged out')
}