import {
  resolveVercelOrigin,
  assertProductionDeployment,
} from '../scripts/vercelOrigin.mjs'

import {
  isStagedReadinessRequest,
  runStagedReadiness,
} from './utils/stagedReadiness.js'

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
  let stage = 'production-validation'

  try {
    console.log('[Portfolio] Initializing production runtime')

    assertProductionDeployment()

    process.env.NODE_ENV = 'production'
    process.env.CLIENT_URL = origin

    // =====================================
    // MONGODB CONFIGURATION
    // =====================================

    stage = 'mongodb-configuration'

    validateMongoConfiguration()

    console.log('[PASS] MongoDB configuration')

    // =====================================
    // AUTHENTICATION CONFIGURATION
    // =====================================

    stage = 'authentication-configuration'

    const { getAuthConfig } =
      await import('./config/auth.js')

    getAuthConfig()

    console.log('[PASS] Authentication configuration')

    // =====================================
    // CLOUDINARY CONFIGURATION
    // =====================================

    stage = 'cloudinary-configuration'

    const { isCloudinaryConfigured } =
      await import('./config/cloudinary.js')

    if (!isCloudinaryConfigured()) {
      throw new Error(
        'Cloudinary configuration is missing.'
      )
    }

    console.log('[PASS] Cloudinary configuration')

    // =====================================
    // DATABASE INITIALIZATION
    // =====================================

    stage = 'database-module-import'

    const { connectDatabase } =
      await import('./config/database.js')

    stage = 'database-connection'

    await connectDatabase()

    console.log('[PASS] MongoDB connected')

    // =====================================
    // EXPRESS INITIALIZATION
    // =====================================

    stage = 'express-application-import'

    const { default: app } =
      await import('./app.js')

    stage = 'express-proxy-configuration'

    if (process.env.VERCEL === '1') {
      app.set('trust proxy', 1)
    }

    console.log('[PASS] Express initialized')

    console.log('[Portfolio] Runtime ready')

    return {
      app,
      connectDatabase,
    }

  } catch (error) {
    const allowedNames = [
      'Error',
      'TypeError',
      'MongoServerError',
      'MongoNetworkError',
      'MongoParseError',
      'MongoServerSelectionError',
      'MongooseServerSelectionError',
      'ZodError',
    ]

    const allowedCodes = [
      'ERR_INVALID_URL',
      'ERR_MODULE_NOT_FOUND',
      'MODULE_NOT_FOUND',
      'ENOTFOUND',
      'ECONNREFUSED',
      'ECONNRESET',
      'ETIMEDOUT',
      'ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR',
      '18',
      '8000',
    ]

    const code = String(
      error?.code ||
      error?.cause?.code ||
      ''
    )

    console.error('[Portfolio] Initialization failed', {
      stage,

      errorType: allowedNames.includes(error?.name)
        ? error.name
        : 'UnknownError',

      errorCode: allowedCodes.includes(code)
        ? code
        : 'Unavailable',

      configuration: {
        mongodbConfigured:
          Boolean(process.env.MONGODB_URI),

        jwtSecretValid:
          /^[a-fA-F0-9]{64}$/.test(
            process.env.JWT_SECRET || ''
          ),

        cloudinaryConfigured:
          Boolean(
            process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET
          ),
      },
    })

    throw error
  }
}


// ========================================
// SERVERLESS HANDLER FACTORY
// ========================================

export function createVercelHandler({
  originResolver = resolveVercelOrigin,

  prepare = prepareRuntime,

  stagedProbe = runStagedReadiness,

  stageEnv = process.env,

  clock = Date.now,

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

const stagedReadiness =
  requestHost !== expectedHost &&
  isStagedReadinessRequest(
    req,
    stageEnv,
    clock()
  )

if (
  requestHost !== expectedHost &&
  !stagedReadiness
) {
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

// Temporary read-only diagnostic.
// Noncanonical requests never reach Express.
if (stagedReadiness) {
  const data = await stagedProbe()

  res.statusCode = 200

  res.setHeader(
    'Content-Type',
    'application/json; charset=utf-8'
  )

  res.setHeader(
    'X-Content-Type-Options',
    'nosniff'
  )

  return res.end(
    JSON.stringify({
      statusCode: 200,
      success: true,
      message: 'Staged portfolio verification passed.',
      data,
    })
  )
}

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