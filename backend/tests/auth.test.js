import test from 'node:test'

import assert from 'node:assert/strict'

import { once } from 'node:events'

import express from 'express'

import bcrypt from 'bcryptjs'

import cookieParser from 'cookie-parser'

import jwt from 'jsonwebtoken'

import { getAuthConfig } from '../config/auth.js'

import {
  createAuthRouter,
} from '../routes/authRoutes.js'

import {
  createAuthMiddleware,
} from '../middleware/authMiddleware.js'

import {
  createSessionToken,
  verifySessionToken,
} from '../utils/sessionToken.js'

import {
  hashPassword,
  verifyPassword,
} from '../utils/password.js'

import {
  errorHandler,
} from '../middleware/errorMiddleware.js'

const origin = 'http://localhost:5173'

const config = getAuthConfig({
  NODE_ENV: 'test',

  JWT_SECRET: 'a'.repeat(64),

  JWT_TTL_SECONDS: '1800',

  CLIENT_URL: origin,
})

const testCredentials = {
  email: 'admin@example.test',

  password: 'test-password-only-2026',
}

const passwordHash = await bcrypt.hash(
  testCredentials.password,
  12
)

async function withFixture(
  callback,
  { loginMax = 20 } = {}
) {
  const user = {
    _id: '507f1f77bcf86cd799439011',

    name: 'Test Administrator',

    email: testCredentials.email,

    passwordHash,

    role: 'admin',

    isActive: true,

    tokenVersion: 0,

    lastLoginAt: null,
  }

  const repository = {
    async findByEmail(email) {
      return email === user.email ? user : null
    },

    async findById(id) {
      return id === user._id ? user : null
    },

    async recordLogin() {
      user.lastLoginAt = new Date()
    },

    async revokeSessions(id, version) {
      if (
        id === user._id &&
        version === user.tokenVersion
      ) {
        user.tokenVersion += 1
      }
    },
  }

  const getConfig = () => config

  const { protectAdmin } = createAuthMiddleware({
    getConfig,

    findUserById: repository.findById,
  })

  const app = express()

  app.disable('x-powered-by')

  app.use(express.json())

  app.use(cookieParser())

  app.use(
    '/api/auth',

    createAuthRouter({
      getConfig,
      repository,
      loginMax,
    })
  )

  app.all(
    '/api/admin/probe',

    ...protectAdmin,

    (req, res) => {
      res.json({ success: true })
    }
  )

  app.use(errorHandler)

  const server = app.listen(0, '127.0.0.1')

  await once(server, 'listening')

  const baseUrl =
    `http://127.0.0.1:${server.address().port}`

  async function request(
    path,
    {
      method = 'GET',

      headers = {},

      body,

      requestOrigin = origin,
    } = {}
  ) {
    const response = await fetch(baseUrl + path, {
      method,

      headers: {
        ...(requestOrigin
          ? { Origin: requestOrigin }
          : {}),

        ...(body !== undefined
          ? { 'Content-Type': 'application/json' }
          : {}),

        ...headers,
      },

      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),
    })

    return {
      status: response.status,

      headers: response.headers,

      body: await response.json(),
    }
  }

  async function login() {
    const response = await request(
      '/api/auth/login',
      {
        method: 'POST',

        body: testCredentials,
      }
    )

    assert.equal(response.status, 200)

    const setCookie = response.headers.get(
      'set-cookie'
    )

    assert.ok(setCookie)

    return {
      response,

      cookie: setCookie.split(';')[0],

      csrfToken: response.body.data.csrfToken,
    }
  }

  try {
    await callback({
      request,
      login,
      user,
    })
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error)
        else resolve()
      })
    })
  }
}

test('Passwords are hashed and verified securely', async () => {
  const password = 'example-long-test-password'

  const hash = await hashPassword(password)

  assert.notEqual(hash, password)

  assert.equal(bcrypt.getRounds(hash), 12)

  assert.equal(
    await verifyPassword(password, hash),
    true
  )

  assert.equal(
    await verifyPassword('incorrect-password', hash),
    false
  )

  await assert.rejects(
    hashPassword('é'.repeat(40))
  )
})

test('JWT validates correct session claims', () => {
  const session = createSessionToken(
    {
      _id: '507f1f77bcf86cd799439011',

      tokenVersion: 0,
    },
    config
  )

  const claims = verifySessionToken(
    session.token,
    config
  )

  assert.equal(
    claims.sub,
    '507f1f77bcf86cd799439011'
  )

  assert.equal(claims.ver, 0)

  assert.equal(claims.csrf, session.csrfToken)
})

test('Invalid signing secret is rejected', () => {
  assert.throws(() =>
    getAuthConfig({
      JWT_SECRET: 'incorrect-secret',
    })
  )
})

test('Production cookie uses secure settings', () => {
  const productionConfig = getAuthConfig({
    NODE_ENV: 'production',

    JWT_SECRET: 'b'.repeat(64),

    CLIENT_URL: 'https://portfolio.example.test',
  })

  assert.equal(
    productionConfig.cookieName,
    '__Host-portfolio_admin'
  )

  assert.equal(
    productionConfig.cookieOptions.secure,
    true
  )

  assert.equal(
    productionConfig.cookieOptions.httpOnly,
    true
  )

  assert.equal(
    productionConfig.cookieOptions.sameSite,
    'strict'
  )
})

test('Login creates an HTTP-only session cookie', async () => {
  await withFixture(async ({ login, user }) => {
    const session = await login()

    const header = session.response.headers.get(
      'set-cookie'
    )

    assert.match(header, /HttpOnly/i)

    assert.match(header, /SameSite=Strict/i)

    assert.match(header, /Max-Age=1800/i)

    assert.equal(
      session.response.headers.get('cache-control'),
      'no-store'
    )

    assert.equal(
      session.response.body.data.user.role,
      'admin'
    )

    assert.equal(
      session.response.body.data.token,
      undefined
    )

    assert.equal(
      session.response.body.data.user.passwordHash,
      undefined
    )

    assert.ok(user.lastLoginAt)
  })
})

test('Incorrect password and unknown account are rejected', async () => {
  await withFixture(async ({ request }) => {
    const wrongPassword = await request(
      '/api/auth/login',
      {
        method: 'POST',

        body: {
          ...testCredentials,
          password: 'wrong-password',
        },
      }
    )

    const unknownAccount = await request(
      '/api/auth/login',
      {
        method: 'POST',

        body: {
          ...testCredentials,

          email: 'unknown@example.test',
        },
      }
    )

    assert.equal(wrongPassword.status, 401)

    assert.equal(unknownAccount.status, 401)

    assert.equal(
      wrongPassword.body.message,
      unknownAccount.body.message
    )

    assert.equal(
      wrongPassword.headers.get('set-cookie'),
      null
    )
  })
})

test('Login rejects invalid fields and untrusted origins', async () => {
  await withFixture(async ({ request }) => {
    const invalidFields = await request(
      '/api/auth/login',
      {
        method: 'POST',

        body: {
          ...testCredentials,

          role: 'admin',
        },
      }
    )

    assert.equal(invalidFields.status, 400)

    const foreignOrigin = await request(
      '/api/auth/login',
      {
        method: 'POST',

        requestOrigin: 'https://untrusted.example',

        body: testCredentials,
      }
    )

    assert.equal(foreignOrigin.status, 403)

    const missingOrigin = await request(
      '/api/auth/login',
      {
        method: 'POST',

        requestOrigin: null,

        body: testCredentials,
      }
    )

    assert.equal(missingOrigin.status, 403)
  })
})

test('Protected routes require authentication', async () => {
  await withFixture(async ({ request }) => {
    const me = await request('/api/auth/me')

    const admin = await request('/api/admin/probe')

    assert.equal(me.status, 401)

    assert.equal(admin.status, 401)
  })
})

test('Valid session retrieves the administrator', async () => {
  await withFixture(async ({ login, request }) => {
    const session = await login()

    const response = await request(
      '/api/auth/me',
      {
        headers: {
          Cookie: session.cookie,
        },
      }
    )

    assert.equal(response.status, 200)

    assert.equal(
      response.body.data.user.email,
      testCredentials.email
    )

    assert.equal(
      response.body.data.csrfToken,
      session.csrfToken
    )
  })
})

test('Administrative writes require a valid CSRF token', async () => {
  await withFixture(async ({ login, request }) => {
    const session = await login()

    const missingToken = await request(
      '/api/admin/probe',
      {
        method: 'POST',

        headers: {
          Cookie: session.cookie,
        },
      }
    )

    assert.equal(missingToken.status, 403)

    const wrongToken = await request(
      '/api/admin/probe',
      {
        method: 'POST',

        headers: {
          Cookie: session.cookie,

          'X-CSRF-Token': '0'.repeat(64),
        },
      }
    )

    assert.equal(wrongToken.status, 403)

    const allowed = await request(
      '/api/admin/probe',
      {
        method: 'POST',

        headers: {
          Cookie: session.cookie,

          'X-CSRF-Token': session.csrfToken,
        },
      }
    )

    assert.equal(allowed.status, 200)
  })
})

test('Cross-origin administrative write is rejected', async () => {
  await withFixture(async ({ login, request }) => {
    const session = await login()

    const response = await request(
      '/api/admin/probe',
      {
        method: 'POST',

        requestOrigin: 'https://untrusted.example',

        headers: {
          Cookie: session.cookie,

          'X-CSRF-Token': session.csrfToken,
        },
      }
    )

    assert.equal(response.status, 403)
  })
})

test('Invalid and expired JWT sessions are rejected', async () => {
  await withFixture(async ({ request, user }) => {
    const invalid = await request(
      '/api/auth/me',
      {
        headers: {
          Cookie:
            `${config.cookieName}=invalid-token`,
        },
      }
    )

    assert.equal(invalid.status, 401)

    const expired = jwt.sign(
      {
        ver: user.tokenVersion,

        csrf: 'c'.repeat(64),
      },
      config.key,
      {
        algorithm: 'HS256',

        subject: user._id,

        issuer: config.issuer,

        audience: config.audience,

        expiresIn: -1,
      }
    )

    const expiredResponse = await request(
      '/api/auth/me',
      {
        headers: {
          Cookie:
            `${config.cookieName}=${expired}`,
        },
      }
    )

    assert.equal(expiredResponse.status, 401)
  })
})

test('Disabled accounts lose access immediately', async () => {
  await withFixture(async ({
    login,
    request,
    user,
  }) => {
    const session = await login()

    user.isActive = false

    const response = await request(
      '/api/auth/me',
      {
        headers: {
          Cookie: session.cookie,
        },
      }
    )

    assert.equal(response.status, 401)
  })
})

test('Non-administrators cannot access admin APIs', async () => {
  await withFixture(async ({
    login,
    request,
    user,
  }) => {
    const session = await login()

    user.role = 'viewer'

    const response = await request(
      '/api/admin/probe',
      {
        headers: {
          Cookie: session.cookie,
        },
      }
    )

    assert.equal(response.status, 403)
  })
})

test('Logout invalidates all previous sessions', async () => {
  await withFixture(async ({
    login,
    request,
    user,
  }) => {
    const first = await login()

    const second = await login()

    const response = await request(
      '/api/auth/logout',
      {
        method: 'POST',

        headers: {
          Cookie: first.cookie,

          'X-CSRF-Token': first.csrfToken,
        },
      }
    )

    assert.equal(response.status, 200)

    assert.equal(user.tokenVersion, 1)

    assert.ok(response.headers.get('set-cookie'))

    for (const session of [first, second]) {
      const revoked = await request(
        '/api/auth/me',
        {
          headers: {
            Cookie: session.cookie,
          },
        }
      )

      assert.equal(revoked.status, 401)
    }
  })
})

test('Repeated failed login attempts are rate limited', async () => {
  await withFixture(
    async ({ request }) => {
      const attempt = () =>
        request('/api/auth/login', {
          method: 'POST',

          body: {
            ...testCredentials,

            password: 'incorrect-password',
          },
        })

      assert.equal((await attempt()).status, 401)

      assert.equal((await attempt()).status, 401)

      assert.equal((await attempt()).status, 429)
    },
    {
      loginMax: 2,
    }
  )
})