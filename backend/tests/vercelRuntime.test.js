import test from 'node:test'

import assert from 'node:assert/strict'

import {
  createVercelHandler,
} from '../vercelRuntime.js'

import {
  resolveVercelOrigin,
  assertProductionDeployment,
} from '../../scripts/vercelOrigin.mjs'


const origin =
  'https://portfolio-test.vercel.app'


function createRequest(
  path = '/api/health',
  host = 'portfolio-test.vercel.app'
) {
  return {
    url: path,

    headers: {
      host,
    },
  }
}


function createResponse() {
  return {
    headers: {},

    statusCode: 200,

    headersSent: false,

    body: '',

    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
    },

    end(body = '') {
      this.body = body

      this.headersSent = true
    },
  }
}


const silentLogger = {
  error() {},
}


// ========================================
// PRODUCTION ORIGIN TESTS
// ========================================

test('Explicit production origin is supported', () => {
  const result = resolveVercelOrigin({
    PORTFOLIO_PUBLIC_ORIGIN: origin,
  })

  assert.equal(result, origin)
})


test('Vercel production domain is supported', () => {
  const result = resolveVercelOrigin({
    VERCEL_PROJECT_PRODUCTION_URL:
      'portfolio-test.vercel.app',
  })

  assert.equal(result, origin)
})


test('Missing production origin is rejected', () => {
  assert.throws(() =>
    resolveVercelOrigin({})
  )
})


test('HTTP production origin is rejected', () => {
  assert.throws(() =>
    resolveVercelOrigin({
      PORTFOLIO_PUBLIC_ORIGIN:
        'http://portfolio-test.vercel.app',
    })
  )
})


test('Origin containing credentials is rejected', () => {
  assert.throws(() =>
    resolveVercelOrigin({
      PORTFOLIO_PUBLIC_ORIGIN:
        'https://user:password@example.com',
    })
  )
})


test('Origin containing a path is rejected', () => {
  assert.throws(() =>
    resolveVercelOrigin({
      PORTFOLIO_PUBLIC_ORIGIN:
        'https://example.com/admin',
    })
  )
})


test('Preview deployment is rejected', () => {
  assert.throws(() =>
    assertProductionDeployment({
      VERCEL_ENV: 'preview',
    })
  )
})


// ========================================
// SERVERLESS RUNTIME TESTS
// ========================================

test(
  'Concurrent requests reuse runtime initialization',

  async () => {
    let initializationCount = 0

    let requestCount = 0

    const handler = createVercelHandler({
      originResolver: () => origin,

      logger: silentLogger,

      prepare: async () => {
        initializationCount += 1

        return {
          connectDatabase: async () => {},

          app(req, res) {
            requestCount += 1

            res.end(
              JSON.stringify({
                success: true,
              })
            )
          },
        }
      },
    })

    await Promise.all([
      handler(createRequest(), createResponse()),
      handler(createRequest(), createResponse()),
      handler(createRequest(), createResponse()),
    ])

    assert.equal(initializationCount, 1)

    assert.equal(requestCount, 3)
  }
)


test(
  'Unexpected hosts cannot initialize the backend',

  async () => {
    let initialized = false

    const handler = createVercelHandler({
      originResolver: () => origin,

      logger: silentLogger,

      prepare: async () => {
        initialized = true
      },
    })

    const response = createResponse()

    await handler(
      createRequest(
        '/api/health',
        'untrusted.example.com'
      ),

      response
    )

    assert.equal(response.statusCode, 421)

    assert.equal(initialized, false)
  }
)


test(
  'Non-API paths are rejected',

  async () => {
    const handler = createVercelHandler({
      originResolver: () => origin,

      logger: silentLogger,
    })

    const response = createResponse()

    await handler(
      createRequest('/about'),
      response
    )

    assert.equal(response.statusCode, 404)
  }
)


test(
  'Initialization errors do not expose secrets',

  async () => {
    const handler = createVercelHandler({
      originResolver: () => origin,

      logger: silentLogger,

      prepare: async () => {
        throw new Error(
          'Sensitive connection details'
        )
      },
    })

    const response = createResponse()

    await handler(
      createRequest(),
      response
    )

    assert.equal(response.statusCode, 503)

    assert.equal(
      response.body.includes(
        'Sensitive connection details'
      ),

      false
    )
  }
)


test(
  'Failed initialization can be retried',

  async () => {
    let attempts = 0

    const handler = createVercelHandler({
      originResolver: () => origin,

      logger: silentLogger,

      prepare: async () => {
        attempts += 1

        if (attempts === 1) {
          throw new Error(
            'Temporary failure'
          )
        }

        return {
          connectDatabase: async () => {},

          app(req, res) {
            res.end('OK')
          },
        }
      },
    })

    const first = createResponse()

    await handler(
      createRequest(),
      first
    )

    const second = createResponse()

    await handler(
      createRequest(),
      second
    )

    assert.equal(first.statusCode, 503)

    assert.equal(second.statusCode, 200)

    assert.equal(attempts, 2)
  }
)


test(
  'API responses are explicitly non-cacheable',

  async () => {
    const handler = createVercelHandler({
      originResolver: () => origin,

      logger: silentLogger,

      prepare: async () => ({
        connectDatabase: async () => {},

        app(req, res) {
          res.end('OK')
        },
      }),
    })

    const response = createResponse()

    await handler(
      createRequest(),
      response
    )

    assert.equal(
      response.headers['cache-control'],
      'no-store'
    )
  }
)