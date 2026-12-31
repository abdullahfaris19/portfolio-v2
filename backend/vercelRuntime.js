import {
  resolveVercelOrigin,
  assertProductionDeployment,
} from '../scripts/vercelOrigin.mjs'


// ========================================
// SAFE JSON RESPONSES
// ========================================

function sendError(
  res,
  statusCode,
  message
) {
  res.statusCode = statusCode

  res.setHeader(
    'Content-Type',
    'application/json; charset=utf-8'
  )

  res.setHeader(
    'Cache-Control',
    'no-store'
  )

  res.setHeader(
    'X-Content-Type-Options',
    'nosniff'
  )

  res.end(
    JSON.stringify({
      statusCode,
      success: false,
      message,
    })
  )
}


// ========================================
// PRODUCTION MONGODB VALIDATION
// ========================================

function validateMongoConfiguration() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error(
      'MongoDB configuration is missing.'
    )
  }

  const parsed = new URL(uri)

  if (parsed.protocol !== 'mongodb+srv:') {
    throw new Error(
      'Production requires an Atlas SRV connection.'
    )
  }

  const parameters = new Map(
    Array.from(parsed.searchParams.entries())
      .map(([key, value]) => [
        key.toLowerCase(),
        value.toLowerCase(),
      ])
  )

  if (
    parameters.get('tls') === 'false' ||
    parameters.get('ssl') === 'false' ||
    parameters.get('tlsinsecure') === 'true' ||
    parameters.get('tlsallowinvalidcertificates') === 'true' ||
    parameters.get('tlsallowinvalidhostnames') === 'true'
  ) {
    throw new Error(
      'Insecure MongoDB TLS settings are not permitted.'
    )
  }
}


// ========================================
// INITIALIZE EXISTING BACKEND
// ========================================

async function prepareRuntime(origin) {
  assertProductionDeployment()

  // Set before importing modules that read env.
  process.env.NODE_ENV = 'production'
  process.env.CLIENT_URL = origin

  validateMongoConfiguration()

  const { getAuthConfig } =
    await import('./config/auth.js')

  // Validate JWT and cookie configuration.
  getAuthConfig()

  const { isCloudinaryConfigured } =
    await import('./config/cloudinary.js')

  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Cloudinary configuration is missing.'
    )
  }

  const { connectDatabase } =
    await import('./config/database.js')

  // Connect before loading application models.
  await connectDatabase()

  const { default: app } =
    await import('./app.js')

  // Trust the Vercel ingress proxy only in Vercel.
  if (process.env.VERCEL === '1') {
    app.set('trust proxy', 1)
  }

  return {
    app,
    connectDatabase,
  }
}


// ========================================
// SERVERLESS HANDLER FACTORY
// ========================================

export function createVercelHandler({
  originResolver = resolveVercelOrigin,

  prepare = prepareRuntime,

  logger = console,
} = {}) {
  let runtimePromise = null

  return async function handler(req, res) {
    res.setHeader(
      'Cache-Control',
      'no-store'
    )

    let origin

    try {
      origin = originResolver()
    } catch {
      return sendError(
        res,
        503,
        'Service configuration is unavailable.'
      )
    }

    // Keep administrative cookies and requests
    // on one canonical production domain.
    const expectedHost =
      new URL(origin).host

    const requestHost =
      req.headers.host?.toLowerCase()

    if (requestHost !== expectedHost) {
      return sendError(
        res,
        421,
        'Use the canonical portfolio domain.'
      )
    }

    const requestPath =
      String(req.url || '').split('?')[0]

    // This function serves only API requests.
    if (!/^\/api(?:\/|$)/.test(requestPath)) {
      return sendError(
        res,
        404,
        'API endpoint not found.'
      )
    }

    try {
      if (!runtimePromise) {
        runtimePromise = Promise.resolve()
          .then(() => prepare(origin))
          .catch(error => {
            runtimePromise = null

            throw error
          })
      }

      const runtime =
        await runtimePromise

      // Reuses the existing Mongoose connection.
      // Reconnects if the connection was lost.
      await runtime.connectDatabase()

      return runtime.app(req, res)

    } catch {
      logger.error(
        'Portfolio serverless initialization or database connection failed.'
      )

      if (!res.headersSent) {
        return sendError(
          res,
          503,
          'Portfolio API is temporarily unavailable.'
        )
      }
    }
  }
}