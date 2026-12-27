import { timingSafeEqual } from 'node:crypto'

import { env } from '../config/env.js'
import ApiError from '../utils/ApiError.js'

const loopbackAddresses = new Set([
  '127.0.0.1',
  '::1',
  '::ffff:127.0.0.1',
])

export function developmentAdminGuard(req, res, next) {
  const allowedEnvironment =
    env.NODE_ENV === 'development' ||
    env.NODE_ENV === 'test'

  const enabled =
    process.env.ENABLE_DEV_ADMIN_API === 'true'

  if (!allowedEnvironment || !enabled) {
    return next(
      new ApiError(404, 'Route not found.')
    )
  }

  const remoteAddress = req.socket.remoteAddress

  if (!loopbackAddresses.has(remoteAddress)) {
    return next(
      new ApiError(403, 'Local access only.')
    )
  }

  const configuredKey =
    process.env.DEV_ADMIN_API_KEY || ''

  if (!/^[a-f0-9]{64}$/i.test(configuredKey)) {
    return next(
      new ApiError(
        503,
        'Development administrator API is unavailable.'
      )
    )
  }

  const suppliedKey =
    req.get('X-Dev-Admin-Key') || ''

  const expected = Buffer.from(configuredKey)
  const received = Buffer.from(suppliedKey)

  const authorized =
    expected.length === received.length &&
    timingSafeEqual(expected, received)

  if (!authorized) {
    return next(
      new ApiError(401, 'Administrator access required.')
    )
  }

  res.set('Cache-Control', 'no-store')

  next()
}