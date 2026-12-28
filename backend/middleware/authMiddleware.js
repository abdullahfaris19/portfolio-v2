import { timingSafeEqual } from 'node:crypto'

import ApiError from '../utils/ApiError.js'

import asyncHandler from '../utils/asyncHandler.js'

import { getAuthConfig } from '../config/auth.js'

import {
  verifySessionToken,
} from '../utils/sessionToken.js'

import {
  authRepository,
} from '../repositories/authRepository.js'

const SAFE_METHODS = new Set([
  'GET',
  'HEAD',
  'OPTIONS',
])

function csrfMatches(received, expected) {
  if (
    typeof received !== 'string' ||
    !/^[a-f0-9]{64}$/.test(received) ||
    typeof expected !== 'string' ||
    !/^[a-f0-9]{64}$/.test(expected)
  ) {
    return false
  }

  return timingSafeEqual(
    Buffer.from(received, 'hex'),
    Buffer.from(expected, 'hex')
  )
}

export function createAuthMiddleware({
  getConfig = getAuthConfig,

  findUserById = authRepository.findById,
} = {}) {
  function requireTrustedOrigin(req, res, next) {
    const config = getConfig()

    if (req.get('Origin') !== config.clientOrigin) {
      return next(
        new ApiError(403, 'Untrusted request origin.')
      )
    }

    next()
  }

  const requireAdmin = asyncHandler(
    async (req, res, next) => {
      res.set('Cache-Control', 'no-store')

      const config = getConfig()

      const token =
        req.cookies?.[config.cookieName]

      if (typeof token !== 'string' || !token) {
        throw new ApiError(
          401,
          'Authentication required.'
        )
      }

      let claims

      try {
        claims = verifySessionToken(token, config)
      } catch {
        throw new ApiError(
          401,
          'Invalid or expired session.'
        )
      }

      const user = await findUserById(claims.sub)

      if (
        !user ||
        !user.isActive ||
        user.tokenVersion !== claims.ver
      ) {
        throw new ApiError(
          401,
          'Session is no longer valid.'
        )
      }

      if (user.role !== 'admin') {
        throw new ApiError(
          403,
          'Administrator access required.'
        )
      }

      req.auth = {
        user,
        claims,
      }

      next()
    }
  )

  function requireCsrf(req, res, next) {
    if (SAFE_METHODS.has(req.method)) {
      return next()
    }

    const config = getConfig()

    if (req.get('Origin') !== config.clientOrigin) {
      return next(
        new ApiError(403, 'Untrusted request origin.')
      )
    }

    const token = req.get('X-CSRF-Token')

    if (!csrfMatches(token, req.auth?.claims?.csrf)) {
      return next(
        new ApiError(403, 'Invalid CSRF token.')
      )
    }

    next()
  }

  return {
    requireAdmin,
    requireCsrf,
    requireTrustedOrigin,

    protectAdmin: [
      requireAdmin,
      requireCsrf,
    ],
  }
}

const middleware = createAuthMiddleware()

export const {
  requireAdmin,
  requireCsrf,
  requireTrustedOrigin,
  protectAdmin,
} = middleware