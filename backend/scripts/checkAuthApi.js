import 'dotenv/config'

import { env } from '../config/env.js'

import {
  connectDatabase,
  disconnectDatabase,
} from '../config/database.js'

import { User } from '../models/index.js'

import {
  verifyPassword,
} from '../utils/password.js'

import {
  DiagnosticAuthError,
  requireDiagnosticCredentials,
  requestJson,
  createLiveAdminSession,
  closeLiveAdminSession,
} from './adminSession.js'

const baseUrl =
  `http://127.0.0.1:${env.PORT}`

let passed = 0

let session

let loggedOut = false

function check(condition, message) {
  if (!condition) {
    throw new DiagnosticAuthError(message)
  }

  passed += 1

  console.log(`[PASS] ${message}`)
}

async function main() {
  try {
    if (
      env.NODE_ENV !== 'development' ||
      env.MONGODB_DB_NAME !== 'portfolio_v2'
    ) {
      throw new DiagnosticAuthError(
        'Use only the portfolio_v2 development database.'
      )
    }

    const {
      email,
      password,
    } = requireDiagnosticCredentials()

    await connectDatabase()

    check(
      true,
      'MongoDB connected'
    )

    const before = await User.findOne({ email })
      .select('+passwordHash +tokenVersion')
      .lean()

    check(
      Boolean(before),
      'Administrator exists in MongoDB'
    )

    check(
      before.role === 'admin',
      'Administrator role verified'
    )

    check(
      before.isActive === true,
      'Administrator is active'
    )

    check(
      before.passwordHash !== password &&
      await verifyPassword(
        password,
        before.passwordHash
      ),
      'Stored password hash verified'
    )

    const anonymous = await requestJson(
      baseUrl,
      '/api/auth/me'
    )

    check(
      anonymous.status === 401,
      'Anonymous session rejected'
    )

    const endpoints = [
      '/api/admin/projects',
      '/api/admin/skills',
      '/api/admin/experiences',
      '/api/admin/educations',
    ]

    for (const endpoint of endpoints) {
      const result = await requestJson(
        baseUrl,
        endpoint
      )

      check(
        result.status === 401,
        `${endpoint}: anonymous access blocked`
      )
    }

    const loginStartedAt = Date.now()

    session = await createLiveAdminSession(baseUrl)

    check(
      session.user.role === 'admin',
      'Administrator login successful'
    )

    const me = await requestJson(
      baseUrl,
      '/api/auth/me',
      {
        headers: session.headers,
      }
    )

    check(
      me.status === 200 &&
      me.body.data.user.id === String(before._id),
      'Session matches MongoDB administrator'
    )

    const afterLogin = await User.findById(
      before._id
    ).lean()

    check(
      afterLogin?.lastLoginAt instanceof Date &&
      afterLogin.lastLoginAt.getTime() >= loginStartedAt - 1000,
      'Last login timestamp stored'
    )

    for (const endpoint of endpoints) {
      const result = await requestJson(
        baseUrl,
        endpoint + '?limit=1',
        {
          headers: session.headers,
        }
      )

      check(
        result.status === 200,
        `${endpoint}: administrator access allowed`
      )
    }

    const missingCsrf = await requestJson(
      baseUrl,
      '/api/auth/logout',
      {
        method: 'POST',

        headers: {
          Cookie: session.headers.Cookie,

          Origin: session.headers.Origin,
        },
      }
    )

    check(
      missingCsrf.status === 403,
      'Missing CSRF token rejected'
    )

    const logout = await session.logout()

    loggedOut = logout.status === 200

    check(
      loggedOut,
      'Logout successful'
    )

    const revoked = await requestJson(
      baseUrl,
      '/api/auth/me',
      {
        headers: session.headers,
      }
    )

    check(
      revoked.status === 401,
      'Previously issued JWT revoked'
    )

    const afterLogout = await User.findById(
      before._id
    )
      .select('+tokenVersion')
      .lean()

    check(
      afterLogout?.tokenVersion ===
        before.tokenVersion + 1,
      'Session revocation persisted in MongoDB'
    )
  } catch (error) {
    console.error(
      'Authentication diagnostic failed:',
      error.name
    )

    if (error.name === 'DiagnosticAuthError') {
      console.error(error.message)
    }

    process.exitCode = 1
  } finally {
    if (session && !loggedOut) {
      try {
        await closeLiveAdminSession(session)
      } catch {
        console.error(
          'Diagnostic session cleanup failed.'
        )

        process.exitCode = 1
      }
    }

    try {
      await disconnectDatabase()
    } catch {
      console.error(
        'Database disconnection failed.'
      )

      process.exitCode = 1
    }
  }

  console.log(`Successful checks: ${passed}`)

  console.log(
    process.exitCode
      ? 'FINAL RESULT: FAILED'
      : 'FINAL RESULT: PASSED'
  )
}

await main()