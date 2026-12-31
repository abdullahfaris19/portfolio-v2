import test from 'node:test'

import assert from 'node:assert/strict'

import express from 'express'

import {
  createHash,
} from 'node:crypto'

import {
  mkdtempSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'

import {
  tmpdir,
} from 'node:os'

import {
  join,
} from 'node:path'

import {
  once,
} from 'node:events'

import {
  createProductionApp,
  getInlineScriptHashes,
} from '../productionApp.js'

import {
  resolveProductionOrigin,
} from '../../scripts/productionOrigin.mjs'

test(
  'Render public origin is resolved correctly',
  () => {

    assert.equal(

      resolveProductionOrigin({
        RENDER_EXTERNAL_URL:
          'https://portfolio.example.com',
      }),

      'https://portfolio.example.com'

    )
  }
)

test(
  'Insecure production origins are rejected',
  () => {

    assert.throws(() => {

      resolveProductionOrigin({
        PORTFOLIO_PUBLIC_ORIGIN:
          'http://example.com',
      })
    })
  }
)

test(
  'Production origins cannot contain credentials or paths',
  () => {

    for (const origin of [
      'https://user:password@example.com',
      'https://example.com/admin',
      'https://example.com?test=true',
    ]) {

      assert.throws(() => {

        resolveProductionOrigin({
          PORTFOLIO_PUBLIC_ORIGIN:
            origin,
        })
      })
    }
  }
)

test(
  'Inline frontend scripts receive CSP hashes',
  () => {

    const source =
      'console.log("theme");'

    const expected =
      createHash('sha256')
        .update(source)
        .digest('base64')

    const hashes =
      getInlineScriptHashes(
        `<script>${source}</script>`
      )

    assert.deepEqual(
      hashes,
      [`'sha256-${expected}'`]
    )
  }
)

test(
  'External scripts do not receive inline hashes',
  () => {

    assert.deepEqual(

      getInlineScriptHashes(
        '<script src="/assets/index.js"></script>'
      ),

      []

    )
  }
)

async function startTestApplication(t, options = {}) {

  const distDirectory =
    mkdtempSync(
      join(
        tmpdir(),
        'portfolio-production-'
      )
    )

  t.after(() => {

    rmSync(
      distDirectory,
      {
        recursive: true,
        force: true,
      }
    )
  })

  mkdirSync(
    join(
      distDirectory,
      'assets'
    )
  )

  writeFileSync(
    join(
      distDirectory,
      'index.html'
    ),

    '<html><body>Portfolio V2</body></html>'
  )

  writeFileSync(
    join(
      distDirectory,
      'assets',
      'index-AB12CD34.js'
    ),

    'console.log("Portfolio");'
  )

  writeFileSync(
    join(
      distDirectory,
      '.production-origin.json'
    ),

    '{"origin":"https://example.com"}'
  )

  const apiApp = express()

  apiApp.get(
    '/api/health',

    (req, res) => {

      res.json({
        success: true,
        message: 'API is healthy',
      })
    }
  )

  apiApp.use((req, res) => {

    res.status(404).json({
      success: false,
      message: 'Not found',
    })
  })

  const app =
    createProductionApp({

      apiApp,

      distDirectory,

      ...options,
    })

  const server =
    app.listen(
      0,
      '127.0.0.1'
    )

  await once(
    server,
    'listening'
  )

  t.after(
    (done) => {

      server.close(done)

    }
  )

  return `http://127.0.0.1:${server.address().port}`
}

test(
  'Production root serves the React application',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(url)

    assert.equal(
      response.status,
      200
    )

    assert.match(
      await response.text(),
      /Portfolio V2/
    )
  }
)

test(
  'Existing REST API remains accessible',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(
        `${url}/api/health`
      )

    assert.equal(
      response.status,
      200
    )

    const result =
      await response.json()

    assert.equal(
      result.success,
      true
    )
  }
)

test(
  'Unknown API endpoints return JSON 404',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(
        `${url}/api/unknown`
      )

    assert.equal(
      response.status,
      404
    )

    assert.equal(
      (await response.json()).success,
      false
    )
  }
)

test(
  'Frontend response includes security headers',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(url)

    assert.ok(
      response.headers.get(
        'content-security-policy'
      )
    )

    assert.equal(
      response.headers.get(
        'x-powered-by'
      ),
      null
    )

    await response.text()
  }
)

test(
  'Versioned JavaScript assets are cacheable',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(
        `${url}/assets/index-AB12CD34.js`
      )

    assert.equal(
      response.status,
      200
    )

    assert.match(

      response.headers.get(
        'cache-control'
      ),

      /immutable/

    )

    await response.text()
  }
)

test(
  'Production metadata is not publicly served',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(
        `${url}/.production-origin.json`
      )

    assert.equal(
      response.status,
      404
    )

    await response.text()
  }
)

test(
  'Hosting health check reports readiness',
  async (t) => {

    const url =
      await startTestApplication(t)

    const response =
      await fetch(
        `${url}/healthz`
      )

    assert.equal(
      response.status,
      200
    )

    assert.equal(
      (await response.json()).status,
      'ready'
    )
  }
)

test(
  'Hosting health check reports unavailable database',
  async (t) => {

    const url =
      await startTestApplication(
        t,
        {
          isReady: () => false,
        }
      )

    const response =
      await fetch(
        `${url}/healthz`
      )

    assert.equal(
      response.status,
      503
    )

    await response.text()
  }
)