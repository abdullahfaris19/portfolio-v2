import {
  before,
  after,
  test,
} from 'node:test'

import assert from 'node:assert/strict'

import { once } from 'node:events'

// Isolated rate limit configuration
process.env.NODE_ENV = 'test'

process.env.CLIENT_URL =
  'http://localhost:5173'

process.env.RATE_LIMIT_WINDOW_MS = '60000'

process.env.RATE_LIMIT_MAX_REQUESTS = '3'

const { default: app } = await import('../app.js')

let server
let baseURL

before(async () => {
  server = app.listen(0, '127.0.0.1')

  await once(server, 'listening')

  const address = server.address()

  baseURL =
    `http://127.0.0.1:${address.port}`
})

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

test('Rate limiter blocks excessive requests', async () => {
  // First three requests should succeed
  for (let index = 0; index < 3; index++) {
    const response = await fetch(
      `${baseURL}/api/health`
    )

    const body = await response.json()

    assert.equal(response.status, 200)

    assert.equal(body.success, true)
  }

  // Fourth request should be blocked
  const blockedResponse = await fetch(
    `${baseURL}/api/health`
  )

  const blockedBody =
    await blockedResponse.json()

  assert.equal(
    blockedResponse.status,
    429
  )

  assert.equal(
    blockedBody.success,
    false
  )

  assert.equal(
    blockedBody.statusCode,
    429
  )

  assert.ok(
    blockedBody.message.includes(
      'Too many requests'
    )
  )

  assert.ok(
    blockedResponse.headers.get(
      'retry-after'
    )
  )
})

test('Root endpoint remains accessible', async () => {
  const response = await fetch(
    `${baseURL}/`
  )

  const body = await response.json()

  assert.equal(response.status, 200)

  assert.equal(body.success, true)
})