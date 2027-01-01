const MAX_TEST_WINDOW_MS = 2 * 60 * 60 * 1000

const EXPECTED_DATABASE = 'portfolio_v2'

const EXPECTED_USER = 'portfolio-app'

const EXPECTED_ROLE = 'readWrite'

const PUBLIC_COLLECTIONS = [
  'projects',
  'skills',
  'experiences',
  'educations',
]

// ========================================
// TEMPORARY STAGED REQUEST AUTHORIZATION
// ========================================

export function isStagedReadinessRequest(
  req,
  env = process.env,
  now = Date.now()
) {
  // Only allow this diagnostic on Vercel.
  if (
    env.VERCEL !== '1' ||
    env.VERCEL_ENV !== 'production'
  ) {
    return false
  }

  // Never enable mutations or authentication.
  if (req.method !== 'GET') {
    return false
  }

  const requestPath =
    String(req.url || '').split('?')[0]

  if (requestPath !== '/api/health/ready') {
    return false
  }

  // Only trust the exact generated deployment host.
  const deploymentHost =
    String(env.VERCEL_URL || '').toLowerCase()

  const requestHost =
    String(req.headers?.host || '').toLowerCase()

  if (
    !/^[a-z0-9-]+\.vercel\.app$/.test(deploymentHost) ||
    requestHost !== deploymentHost
  ) {
    return false
  }

  // Disabled unless an expiration is explicitly supplied.
  const expiration =
    env.PORTFOLIO_STAGED_READINESS_UNTIL

  if (
    !expiration ||
    !/^\d+$/.test(expiration)
  ) {
    return false
  }

  const expiresAt = Number(expiration) * 1000

  if (!Number.isSafeInteger(expiresAt)) {
    return false
  }

  // Reject expired or unusually long test windows.
  if (
    expiresAt <= now ||
    expiresAt - now > MAX_TEST_WINDOW_MS
  ) {
    return false
  }

  return true
}


// ========================================
// VERIFY THE ACTUAL DATABASE CONNECTION
// ========================================

export async function verifyStagedDatabase(db) {
  if (
    !db ||
    db.databaseName !== EXPECTED_DATABASE
  ) {
    throw new Error(
      'Unexpected database configuration.'
    )
  }

  await db.command({ ping: 1 })

  const status = await db.admin().command({
    connectionStatus: 1,
  })

  const users =
    status.authInfo?.authenticatedUsers || []

  const roles =
    status.authInfo?.authenticatedUserRoles || []

  const correctUser =
    users.length === 1 &&
    users[0].user === EXPECTED_USER &&
    users[0].db === 'admin'

  const correctRole =
    roles.length === 1 &&
    roles[0].role === EXPECTED_ROLE &&
    roles[0].db === EXPECTED_DATABASE &&
    (
      roles[0].collection == null ||
      roles[0].collection === ''
    )

  if (!correctUser || !correctRole) {
    throw new Error(
      'Database least-privilege verification failed.'
    )
  }

  const publishedRecords = {}

  for (const collection of PUBLIC_COLLECTIONS) {
    publishedRecords[collection] =
      await db.collection(collection)
        .countDocuments({
          publicationStatus: 'published',
        })
  }

  return {
    status: 'ready',

    database: {
      connected: true,
      reachable: true,
    },

    leastPrivilege: true,

    publishedRecords,
  }
}


// ========================================
// USE THE EXISTING MONGOOSE CONNECTION
// ========================================

export async function runStagedReadiness() {
  const { default: mongoose } =
    await import('mongoose')

  return verifyStagedDatabase(
    mongoose.connection.db
  )
}