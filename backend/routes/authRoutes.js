import { Router } from 'express'

import { rateLimit } from 'express-rate-limit'

import ApiError from '../utils/ApiError.js'

import ApiResponse from '../utils/ApiResponse.js'

import asyncHandler from '../utils/asyncHandler.js'

import { getAuthConfig } from '../config/auth.js'

import { loginSchema } from '../validators/authValidator.js'

import {
  authRepository,
} from '../repositories/authRepository.js'

import {
  loginAdmin,
  publicUser,
} from '../services/authService.js'

import {
  createAuthMiddleware,
} from '../middleware/authMiddleware.js'

export function createAuthRouter({
  getConfig = getAuthConfig,

  repository = authRepository,

  loginMax = 5,
} = {}) {
  const router = Router()

  const {
    requireAdmin,
    requireTrustedOrigin,
    protectAdmin,
  } = createAuthMiddleware({
    getConfig,
    findUserById: repository.findById,
  })

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: loginMax,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    handler: (req, res, next) => {
      next(
        new ApiError(
          429,
          'Too many login attempts. Try again later.'
        )
      )
    },
  })

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })

  // POST /api/auth/login

  router.post(
    '/login',

    requireTrustedOrigin,

    loginLimiter,

    asyncHandler(async (req, res) => {
      const result = loginSchema.safeParse(req.body)

      if (!result.success) {
        throw new ApiError(
          400,
          'Provide a valid email and password.'
        )
      }

      const config = getConfig()

      const session = await loginAdmin(
        result.data,
        config,
        repository
      )

      res.cookie(
        config.cookieName,
        session.token,
        {
          ...config.cookieOptions,

          maxAge: session.expiresIn * 1000,
        }
      )

      res.status(200).json(
        new ApiResponse(
          200,
          {
            user: session.user,
            csrfToken: session.csrfToken,
            expiresIn: session.expiresIn,
          },
          'Login successful.'
        )
      )
    })
  )

  // GET /api/auth/me

  router.get(
    '/me',

    requireAdmin,

    (req, res) => {
      res.status(200).json(
        new ApiResponse(
          200,
          {
            user: publicUser(req.auth.user),

            csrfToken: req.auth.claims.csrf,
          },
          'Administrator session is valid.'
        )
      )
    }
  )

  // POST /api/auth/logout

  router.post(
    '/logout',

    ...protectAdmin,

    asyncHandler(async (req, res) => {
      const config = getConfig()

      await repository.revokeSessions(
        req.auth.user._id,
        req.auth.claims.ver
      )

      res.clearCookie(
        config.cookieName,
        config.cookieOptions
      )

      res.status(200).json(
        new ApiResponse(
          200,
          null,
          'Logout successful.'
        )
      )
    })
  )

  return router
}

export default createAuthRouter()