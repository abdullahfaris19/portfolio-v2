import {
  before,
  after,
  test,
} from 'node:test'

import assert from 'node:assert/strict'
import { once } from 'node:events'

import express from 'express'
import cookieParser from 'cookie-parser'

import {
  createTestAdminAuth,
} from './helpers/adminSession.js'

process.env.NODE_ENV = 'test'

const {
  createDashboardRouter,
} = await import('../routes/dashboardRoutes.js')

const {
  countProjectStatuses,
} = await import('../services/dashboardService.js')

const {
  notFound,
  errorHandler,
} = await import('../middleware/errorMiddleware.js')

const auth = createTestAdminAuth()

const summary = {
  statistics: {
    projects: 4,
    skills: 12,
    experiences: 2,
    educations: 3,
  },

  publication: {
    total: 4,
    published: 2,
    draft: 1,
    archived: 1,
    other: 0,
  },

  recentProjects: [],

  generatedAt: '2026-12-28T00:00:00.000Z',
}

let summaryCalls = 0

const app = express()

app.use(express.json())
app.use(cookieParser())

app.use(
  '/api/admin/dashboard',

  createDashboardRouter({
    guard: auth.guard,

    loadSummary: async () => {
      summaryCalls += 1

      return summary
    },
  })
)

app.use(notFound)
app.use(errorHandler)

let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')

  await once(server, 'listening')

  baseUrl =
    `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (!server) return

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error)
      else resolve()
    })
  })
})

async function request(mode = 'none') {
  const response = await fetch(
    `${baseUrl}/api/admin/dashboard`,

    {
      headers: auth.headersFor(mode),
    }
  )

  return {
    status: response.status,
    headers: response.headers,
    body: await response.json(),
  }
}

test('Dashboard rejects anonymous access', async () => {
  const before = summaryCalls

  const result = await request()

  assert.equal(result.status, 401)

  assert.equal(summaryCalls, before)
})

test('Dashboard rejects invalid JWT', async () => {
  const result = await request('invalid')

  assert.equal(result.status, 401)
})

test('Dashboard rejects revoked administrator sessions', async () => {
  const result = await request('revoked')

  assert.equal(result.status, 401)
})

test('Dashboard rejects legacy administrator key', async () => {
  const result = await request('legacy')

  assert.equal(result.status, 401)
})

test('Valid administrator can retrieve dashboard summary', async () => {
  const result = await request('no-csrf')

  assert.equal(result.status, 200)

  assert.equal(result.body.success, true)

  assert.deepEqual(
    result.body.data,
    summary
  )

  assert.equal(
    result.headers.get('cache-control'),
    'no-store'
  )
})

test('Project publication counts are calculated correctly', () => {
  const result = countProjectStatuses([
    { _id: 'published', count: 4 },
    { _id: 'draft', count: 2 },
    { _id: 'archived', count: 1 },
    { _id: null, count: 1 },
  ])

  assert.deepEqual(result, {
    total: 8,
    published: 4,
    draft: 2,
    archived: 1,
    other: 1,
  })
})

test('Empty project collection returns zero counts', () => {
  assert.deepEqual(
    countProjectStatuses([]),

    {
      total: 0,
      published: 0,
      draft: 0,
      archived: 0,
      other: 0,
    }
  )
})