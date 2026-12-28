import 'dotenv/config'

export function getAuthConfig(source = process.env) {
  const secret = source.JWT_SECRET || ''

  if (!/^[a-fA-F0-9]{64}$/.test(secret)) {
    throw new Error(
      'JWT_SECRET must be a 64-character hexadecimal secret.'
    )
  }

  const ttlSeconds = Number(
    source.JWT_TTL_SECONDS || 1800
  )

  if (
    !Number.isInteger(ttlSeconds) ||
    ttlSeconds < 300 ||
    ttlSeconds > 3600
  ) {
    throw new Error(
      'JWT_TTL_SECONDS must be between 300 and 3600.'
    )
  }

  const production = source.NODE_ENV === 'production'

  const clientOrigin =
    source.CLIENT_URL || 'http://localhost:5173'

  const parsedOrigin = new URL(clientOrigin)

  if (parsedOrigin.origin !== clientOrigin) {
    throw new Error('CLIENT_URL must be a valid origin.')
  }

  if (production && parsedOrigin.protocol !== 'https:') {
    throw new Error('Production requires HTTPS.')
  }

  return {
    key: Buffer.from(secret, 'hex'),

    ttlSeconds,

    issuer: 'portfolio-v2',

    audience: 'portfolio-admin',

    clientOrigin,

    cookieName: production
      ? '__Host-portfolio_admin'
      : 'portfolio_admin',

    cookieOptions: {
      httpOnly: true,
      secure: production,
      sameSite: 'strict',
      path: '/',
    },
  }
}