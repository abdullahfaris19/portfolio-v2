import test from 'node:test'
import assert from 'node:assert/strict'

import {
  isStagedReadinessRequest,
  verifyStagedDatabase,
} from '../utils/stagedReadiness.js'

import {
  createVercelHandler,
} from '../vercelRuntime.js'

const NOW = 1800000000000

const PRODUCTION_HOST =
  'abdullah-faris-portfolio-v2.vercel.app'

const STAGED_HOST =
  'portfolio-test-deployment.vercel.app'

const env = {
  VERCEL: '1',
  VERCEL_ENV: 'production',
  VERCEL_URL: STAGED_HOST,

  PORTFOLIO_STAGED_READINESS_UNTIL:
    String(NOW / 1000 + 3600),
}

function request(
  host = STAGED_HOST,
  url = '/api/health/ready',
  method = 'GET'
) {
  return {
    method,
    url,
    headers: { host },
  }
}

function allowed(req, overrides = {}) {
  return isStagedReadinessRequest(
    req,
    { ...env, ...overrides },
    NOW
  )
}


// ========================================
// REQUEST AUTHORIZATION TESTS
// ========================================

test('Exact staged readiness request is allowed', () => {
  assert.equal(allowed(request()), true)
})

test('Unrecognized host is blocked', () => {
  assert.equal(
    allowed(request('untrusted.vercel.app')),
    false
  )
})

test('Administrator login is blocked', () => {
  assert.equal(
    allowed(
      request(
        STAGED_HOST,
        '/api/auth/login',
        'POST'
      )
    ),
    false
  )
})

test('Public project route is blocked on staged host', () => {
  assert.equal(
    allowed(
      request(STAGED_HOST, '/api/projects')
    ),
    false
  )
})

test('Staged database mutations are blocked', () => {
  assert.equal(
    allowed(
      request(
        STAGED_HOST,
        '/api/admin/projects',
        'POST'
      )
    ),
    false
  )
})

test('Non-GET readiness requests are blocked', () => {
  for (const method of [
    'POST',
    'PATCH',
    'PUT',
    'DELETE',
    'OPTIONS',
    'HEAD',
  ]) {
    assert.equal(
      allowed(
        request(
          STAGED_HOST,
          '/api/health/ready',
          method
        )
      ),
      false
    )
  }
})

test('Expired verification window is blocked', () => {
  assert.equal(
    allowed(request(), {
      PORTFOLIO_STAGED_READINESS_UNTIL:
        String(NOW / 1000 - 1),
    }),
    false
  )
})

test('Missing expiration disables staged verification', () => {
  assert.equal(
    allowed(request(), {
      PORTFOLIO_STAGED_READINESS_UNTIL: undefined,
    }),
    false
  )
})

test('Excessively long expiration is rejected', () => {
  assert.equal(
    allowed(request(), {
      PORTFOLIO_STAGED_READINESS_UNTIL:
        String(NOW / 1000 + 10800),
    }),
    false
  )
})

test('Invalid expiration is rejected', () => {
  assert.equal(
    allowed(request(), {
      PORTFOLIO_STAGED_READINESS_UNTIL: 'invalid',
    }),
    false
  )
})

test('Preview environment is blocked', () => {
  assert.equal(
    allowed(request(), {
      VERCEL_ENV: 'preview',
    }),
    false
  )
})

test('Non-Vercel environment is blocked', () => {
  assert.equal(
    allowed(request(), {
      VERCEL: undefined,
    }),
    false
  )
})


// ========================================
// DATABASE VERIFICATION TESTS
// ========================================

function mockDatabase({
  role = {
    role: 'readWrite',
    db: 'portfolio_v2',
  },
  user = {
    user: 'portfolio-app',
    db: 'admin',
  },
} = {}) {
  const counts = {
    projects: 4,
    skills: 18,
    experiences: 1,
    educations: 4,
  }

  return {
    databaseName: 'portfolio_v2',

    async command() {
      return { ok: 1 }
    },

    admin() {
      return {
        async command() {
          return {
            authInfo: {
              authenticatedUsers: [user],
              authenticatedUserRoles: [role],
            },
          }
        },
      }
    },

    collection(name) {
      return {
        async countDocuments(filter) {
          assert.deepEqual(filter, {
            publicationStatus: 'published',
          })

          return counts[name]
        },
      }
    },
  }
}

test('Correct database user and role pass verification', async () => {
  const report =
    await verifyStagedDatabase(mockDatabase())

  assert.equal(report.leastPrivilege, true)

  assert.deepEqual(report.publishedRecords, {
    projects: 4,
    skills: 18,
    experiences: 1,
    educations: 4,
  })
})

test('Broad database role is rejected', async () => {
  await assert.rejects(
    verifyStagedDatabase(
      mockDatabase({
        role: {
          role: 'readWriteAnyDatabase',
          db: 'admin',
        },
      })
    ),
    /least-privilege/
  )
})

test('Incorrect collection restriction is rejected', async () => {
  await assert.rejects(
    verifyStagedDatabase(
      mockDatabase({
        role: {
          role: 'readWrite',
          db: 'portfolio_v2',
          collection:
            'Leave empty for all collections in this database',
        },
      })
    ),
    /least-privilege/
  )
})

test('Previous broad-access database user is rejected', async () => {
  await assert.rejects(
    verifyStagedDatabase(
      mockDatabase({
        user: {
          user: 'abdullahfaris4838_db_user',
          db: 'admin',
        },
      })
    ),
    /least-privilege/
  )
})


// ========================================
// SERVERLESS HANDLER INTEGRATION TESTS
// ========================================

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    headersSent: false,

    setHeader(key, value) {
      this.headers[key] = value
    },

    end(body) {
      this.body = JSON.parse(body)
      this.headersSent = true
    },
  }
}

function createTestHandler() {
  const calls = {
    application: 0,
    diagnostic: 0,
  }

  const handler = createVercelHandler({
    originResolver:
      () => `https://${PRODUCTION_HOST}`,

    stageEnv: env,

    clock: () => NOW,

    logger: {
      error() {},
    },

    prepare: async () => ({
      async connectDatabase() {},

      app(req, res) {
        calls.application++

        res.end(
          JSON.stringify({
            success: true,
          })
        )
      },
    }),

    stagedProbe: async () => {
      calls.diagnostic++

      return {
        status: 'ready',
        leastPrivilege: true,
      }
    },
  })

  return { handler, calls }
}

test('Canonical requests continue to reach Express', async () => {
  const { handler, calls } = createTestHandler()

  const res = createResponse()

  await handler(
    request(PRODUCTION_HOST, '/api/projects'),
    res
  )

  assert.equal(res.statusCode, 200)
  assert.equal(calls.application, 1)
  assert.equal(calls.diagnostic, 0)
})

test('Staged readiness never reaches Express', async () => {
  const { handler, calls } = createTestHandler()

  const res = createResponse()

  await handler(request(), res)

  assert.equal(res.statusCode, 200)
  assert.equal(res.body.success, true)
  assert.equal(calls.application, 0)
  assert.equal(calls.diagnostic, 1)
})

test('Other staged API requests remain blocked', async () => {
  const { handler, calls } = createTestHandler()

  const res = createResponse()

  await handler(
    request(STAGED_HOST, '/api/admin/projects'),
    res
  )

  assert.equal(res.statusCode, 421)
  assert.equal(calls.application, 0)
  assert.equal(calls.diagnostic, 0)
})