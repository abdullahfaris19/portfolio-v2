import jwt from 'jsonwebtoken'

import {
  randomBytes,
  randomUUID,
} from 'node:crypto'

import { getAuthConfig } from '../config/auth.js'

export function createSessionToken(
  user,
  config = getAuthConfig()
) {
  const csrfToken = randomBytes(32).toString('hex')

  const token = jwt.sign(
    {
      ver: user.tokenVersion,
      csrf: csrfToken,
    },
    config.key,
    {
      algorithm: 'HS256',
      subject: String(user._id),
      issuer: config.issuer,
      audience: config.audience,
      expiresIn: config.ttlSeconds,
      jwtid: randomUUID(),
    }
  )

  return {
    token,
    csrfToken,
    expiresIn: config.ttlSeconds,
  }
}

export function verifySessionToken(
  token,
  config = getAuthConfig()
) {
  const payload = jwt.verify(token, config.key, {
    algorithms: ['HS256'],
    issuer: config.issuer,
    audience: config.audience,
    maxAge: config.ttlSeconds,
  })

  if (
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(payload.sub) ||
    !Number.isSafeInteger(payload.ver) ||
    payload.ver < 0 ||
    !Number.isSafeInteger(payload.exp) ||
    typeof payload.csrf !== 'string' ||
    !/^[a-f0-9]{64}$/.test(payload.csrf)
  ) {
    throw new Error('Invalid session claims.')
  }

  return payload
}