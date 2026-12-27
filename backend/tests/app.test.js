import {
  before,
  after,
  test,
} from 'node:test'

import assert from 'node:assert/strict'

import { once } from 'node:events'

// Configure an isolated testing environment
process.env.NODE_ENV = 'test'

process.env.CLIENT_URL =
  'http://localhost:5173'

process.env.RATE_LIMIT_WINDOW_MS = '60000'

process.env.RATE_LIMIT_MAX_REQUESTS = '1000'

// Import after setting test environment variables
const { default: app } = await import('../app.js')

let server
let baseURL

// ========================================
// TEST SERVER SETUP
// ========================================

before(async () => {
  server = app.listen(0, '127.0.0.1')

  await once(server, 'listening')

  const address = server.address()

  baseURL =
    `http://127.0.0.1:${address.port}`
})

// ========================================
// TEST SERVER CLEANUP
// ========================================

after(async () => {
  if (!server) {
    return
  }

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error)
        return
      }

      resolve()
    })
  })
})

// ========================================
// ROOT ENDPOINT
// ========================================

test('GET / returns welcome response', async () => {
  const response = await fetch(`${baseURL}/`)

  const body = await response.json()

  assert.equal(response.status, 200)

  assert.equal(body.success, true)

  assert.equal(
    body.message,
    'Welcome to Portfolio V2.0 Backend'
  )

  assert.equal(body.version, '1.0.0')
})

// ========================================
// API ROOT
// ========================================

test('GET /api returns API information', async () => {
  const response = await fetch(
    `${baseURL}/api`
  )

  const body = await response.json()

  assert.equal(response.status, 200)

  assert.equal(body.success, true)

  assert.equal(body.statusCode, 200)

  assert.equal(
    body.data.endpoints.health,
    '/api/health'
  )
})

// ========================================
// HEALTH ENDPOINT
// ========================================

test('GET /api/health returns healthy status', async () => {
  const response = await fetch(
    `${baseURL}/api/health`
  )

  const body = await response.json()

  assert.equal(response.status, 200)

  assert.equal(body.success, true)

  assert.equal(
    body.data.status,
    'healthy'
  )

  assert.equal(
    body.data.environment,
    'test'
  )

  assert.equal(
    typeof body.data.uptime,
    'number'
  )

  assert.ok(body.timestamp)

  assert.ok(
    !Number.isNaN(Date.parse(body.timestamp))
  )
})

// ========================================
// RESPONSE CONTENT TYPE
// ========================================

test('API returns JSON content type', async () => {
  const response = await fetch(
    `${baseURL}/api/health`
  )

  assert.match(
    response.headers.get('content-type'),
    /application\/json/
  )

  await response.json()
})

// ========================================
// UNKNOWN ROUTES
// ========================================

test('Unknown API endpoint returns 404', async () => {
  const response = await fetch(
    `${baseURL}/api/unknown`
  )

  const body = await response.json()

  assert.equal(response.status, 404)

  assert.equal(body.success, false)

  assert.equal(body.statusCode, 404)

  assert.ok(
    body.message.includes('Route not found')
  )
})

// ========================================
// ERROR INFORMATION SECURITY
// ========================================

test('Error response hides stack traces', async () => {
  const response = await fetch(
    `${baseURL}/api/unknown`
  )

  const body = await response.json()

  assert.equal(response.status, 404)

  assert.equal(body.stack, undefined)
})

// ========================================
// ALLOWED CORS ORIGIN
// ========================================

test('Configured frontend origin is allowed', async () => {
  const response = await fetch(
    `${baseURL}/api/health`,
    {
      headers: {
        Origin: 'http://localhost:5173',
      },
    }
  )

  assert.equal(response.status, 200)

  assert.equal(
    response.headers.get(
      'access-control-allow-origin'
    ),
    'http://localhost:5173'
  )

  assert.equal(
    response.headers.get(
      'access-control-allow-credentials'
    ),
    'true'
  )

  await response.json()
})

// ========================================
// BLOCKED CORS ORIGIN
// ========================================

test('Unauthorized origin is rejected', async () => {
  const response = await fetch(
    `${baseURL}/api/health`,
    {
      headers: {
        Origin: 'https://example.com',
      },
    }
  )

  const body = await response.json()

  assert.equal(response.status, 403)

  assert.equal(body.success, false)

  assert.equal(
    response.headers.get(
      'access-control-allow-origin'
    ),
    null
  )
})

// ========================================
// CORS PREFLIGHT
// ========================================

test('CORS preflight request succeeds', async () => {
  const response = await fetch(
    `${baseURL}/api/health`,
    {
      method: 'OPTIONS',

      headers: {
        Origin: 'http://localhost:5173',

        'Access-Control-Request-Method':
          'GET',

        'Access-Control-Request-Headers':
          'Content-Type',
      },
    }
  )

  assert.equal(response.status, 204)

  assert.equal(
    response.headers.get(
      'access-control-allow-origin'
    ),
    'http://localhost:5173'
  )
})

// ========================================
// SECURITY HEADERS
// ========================================

test('Helmet security headers are enabled', async () => {
  const response = await fetch(
    `${baseURL}/api/health`
  )

  assert.equal(
    response.headers.get(
      'x-content-type-options'
    ),
    'nosniff'
  )

  assert.ok(
    response.headers.get(
      'x-frame-options'
    )
  )

  assert.ok(
    response.headers.get(
      'content-security-policy'
    )
  )

  await response.json()
})

// ========================================
// SERVER INFORMATION
// ========================================

test('Express powered-by header is disabled', async () => {
  const response = await fetch(
    `${baseURL}/api/health`
  )

  assert.equal(
    response.headers.get('x-powered-by'),
    null
  )

  await response.json()
})

// ========================================
// INVALID JSON
// ========================================

test('Malformed JSON returns 400', async () => {
  const response = await fetch(
    `${baseURL}/api/health`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: '{"invalid":',
    }
  )

  const body = await response.json()

  assert.equal(response.status, 400)

  assert.equal(body.success, false)

  assert.equal(
    body.message,
    'Invalid JSON request body.'
  )
})

// ========================================
// REQUEST SIZE LIMIT
// ========================================

test('Oversized request body returns 413', async () => {
  const largeBody = JSON.stringify({
    message: 'a'.repeat(1024 * 1024 + 100),
  })

  const response = await fetch(
    `${baseURL}/api/health`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: largeBody,
    }
  )

  const body = await response.json()

  assert.equal(response.status, 413)

  assert.equal(body.success, false)

  assert.equal(
    body.message,
    'Request body is too large.'
  )
})

// ========================================
// RATE LIMIT HEADERS
// ========================================

test('API exposes rate limit headers', async () => {
  const response = await fetch(
    `${baseURL}/api/health`
  )

  assert.ok(
    response.headers.get('ratelimit')
  )

  assert.ok(
    response.headers.get('ratelimit-policy')
  )

  await response.json()
})


// ========================================
// DATABASE HEALTH STATUS
// ========================================

test('Health endpoint includes database status', async () => {
  const response = await fetch(
    `${baseURL}/api/health`
  )

  const body = await response.json()

  assert.equal(response.status, 200)

  assert.equal(
    body.data.database.connected,
    false
  )

  assert.equal(
    body.data.database.status,
    'disconnected'
  )
})

// ========================================
// DATABASE READINESS
// ========================================

test('Readiness returns 503 when database is disconnected', async () => {
  const response = await fetch(
    `${baseURL}/api/health/ready`
  )

  const body = await response.json()

  assert.equal(response.status, 503)

  assert.equal(body.success, false)

  assert.equal(
    body.data.status,
    'unavailable'
  )

  assert.equal(
    body.data.database.connected,
    false
  )

  assert.equal(
    body.data.database.reachable,
    false
  )
})