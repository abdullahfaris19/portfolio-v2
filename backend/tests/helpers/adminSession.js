import { getAuthConfig } from '../../config/auth.js'

import {
  createSessionToken,
} from '../../utils/sessionToken.js'

import {
  createAuthMiddleware,
} from '../../middleware/authMiddleware.js'

export function createTestAdminAuth({
  legacyKey = 'a'.repeat(64),
} = {}) {
  const origin = 'http://localhost:5173'

  const config = getAuthConfig({
    NODE_ENV: 'test',
    JWT_SECRET: 'd'.repeat(64),
    JWT_TTL_SECONDS: '1800',
    CLIENT_URL: origin,
  })

  const user = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test Administrator',
    email: 'admin@example.test',
    role: 'admin',
    isActive: true,
    tokenVersion: 0,
  }

  const session = createSessionToken(user, config)

  const revokedSession = createSessionToken(
    { ...user, tokenVersion: 1 },
    config
  )

  const middleware = createAuthMiddleware({
    getConfig: () => config,
    findUserById: async (id) =>
      id === user._id ? user : null,
  })

  const cookie = `${config.cookieName}=${session.token}`

  const headers = {
    Origin: origin,
    Cookie: cookie,
    'X-CSRF-Token': session.csrfToken,
  }

  const invalidHeaders = {
    Origin: origin,
    Cookie: `${config.cookieName}=invalid-session`,
  }

  const legacyHeaders = {
    Origin: origin,
    'X-Dev-Admin-Key': legacyKey,
  }

  const revokedHeaders = {
    Origin: origin,
    Cookie: `${config.cookieName}=${revokedSession.token}`,
    'X-CSRF-Token': revokedSession.csrfToken,
  }

  const noCsrfHeaders = {
    Origin: origin,
    Cookie: cookie,
  }

  function headersFor(mode = 'none') {
    switch (mode) {
      case 'valid':
        return { ...headers }
      case 'invalid':
        return { ...invalidHeaders }
      case 'legacy':
        return { ...legacyHeaders }
      case 'revoked':
        return { ...revokedHeaders }
      case 'no-csrf':
        return { ...noCsrfHeaders }
      case 'none':
        return {}
      default:
        throw new Error(`Unknown authentication test mode: ${mode}`)
    }
  }

  return {
    guard: middleware.protectAdmin,
    user,
    headers,
    invalidHeaders,
    legacyHeaders,
    revokedHeaders,
    noCsrfHeaders,
    headersFor,
  }
}
