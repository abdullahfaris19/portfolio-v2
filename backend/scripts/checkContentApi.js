import 'dotenv/config'

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

import { env } from '../config/env.js'

import {
  DiagnosticAuthError,
  requireDiagnosticCredentials,
  createLiveAdminSession,
  closeLiveAdminSession,
} from './adminSession.js'

import {
  connectDatabase,
  disconnectDatabase,
} from '../config/database.js'

import {
  Skill,
  Experience,
  Education,
} from '../models/index.js'

// ========================================
// CONFIGURATION
// ========================================

const baseUrl =
  `http://127.0.0.1:${env.PORT}/api`

let adminSession

const runId = randomUUID()

const marker = `Diagnostic-${runId}`

const createdRecords = []

let passedChecks = 0

// ========================================
// SAFETY GUARDS
// ========================================

function validateEnvironment() {
  assert.equal(
    env.NODE_ENV,
    'development',
    'Diagnostics require development mode.'
  )

  assert.equal(
    env.MONGODB_DB_NAME,
    'portfolio_v2',
    'Unexpected database name.'
  )

  requireDiagnosticCredentials()
}

// ========================================
// HTTP HELPER
// ========================================

async function request(
  path,
  {
    method = 'GET',
    body,
    admin = false,
    expectedStatus = 200,
  } = {}
) {
  const headers = {
    Accept: 'application/json',
  }

  if (admin) {
    if (!adminSession) throw new DiagnosticAuthError('Session is unavailable.')
    Object.assign(headers, adminSession.headers)
  }

  if (body !== undefined) {
    headers['Content-Type'] =
      'application/json'
  }

  const response = await fetch(
    `${baseUrl}${path}`,
    {
      method,
      headers,

      body:
        body === undefined
          ? undefined
          : JSON.stringify(body),

      redirect: 'error',
      signal:
        AbortSignal.timeout(15000),
    }
  )

  const result = await response.json()

  assert.equal(
    response.status,
    expectedStatus,
    `${method} ${path}: expected ${expectedStatus}, received ${response.status}`
  )

  return result
}

function pass(message) {
  passedChecks += 1

  console.log(`[PASS] ${message}`)
}

// ========================================
// RESOURCE FIXTURES
// ========================================

const resources = [
  {
    name: 'skills',

    Model: Skill,

    markerField: 'name',

    body: {
      name: marker,

      slug: `diagnostic-${runId}`,

      category: 'frontend',

      level: 'intermediate',

      featured: true,
    },

    update: {
      level: 'advanced',
    },
  },

  {
    name: 'experiences',

    Model: Experience,

    markerField: 'company',

    body: {
      company: marker,

      role: 'Diagnostic Developer',

      employmentType: 'internship',

      startDate: '2026-01-01',

      isCurrent: true,

      workMode: 'remote',
    },

    update: {
      role: 'Updated Diagnostic Developer',
    },
  },

  {
    name: 'educations',

    Model: Education,

    markerField: 'institution',

    body: {
      institution: marker,

      qualification: 'Diagnostic Degree',

      type: 'degree',

      startYear: 2023,

      endYear: 2027,

      status: 'in-progress',
    },

    update: {
      status: 'completed',
    },
  },
]

// ========================================
// PUBLIC VISIBILITY
// ========================================

async function checkVisibility(
  resource,
  expected
) {
  const result = await request(
    `/${resource.name}?search=${encodeURIComponent(marker)}`
  )

  const exists = result.data.items.some(
    (item) =>
      item[resource.markerField] === marker
  )

  assert.equal(
    exists,
    expected,
    `${resource.name}: unexpected public visibility`
  )
}

// ========================================
// CREATE DIAGNOSTIC RECORD
// ========================================

async function createRecord(resource) {
  const result = await request(
    `/admin/${resource.name}`,
    {
      method: 'POST',

      body: resource.body,

      admin: true,

      expectedStatus: 201,
    }
  )

  const id = result.data._id

  assert.ok(id)

  createdRecords.push({
    resource,
    id,
  })

  assert.equal(
    result.data.publicationStatus,
    'draft'
  )

  const stored =
    await resource.Model.findById(id)

  assert.ok(stored)

  assert.equal(
    stored[resource.markerField],
    marker
  )

  pass(`${resource.name}: draft created in MongoDB`)

  return id
}

// ========================================
// INVALID BUSINESS RULES
// ========================================

async function checkBusinessRules(
  resource,
  id
) {
  const path =
    `/admin/${resource.name}/${id}`

  if (resource.name === 'skills') {
    await request(
      '/admin/skills',
      {
        method: 'POST',

        body: resource.body,

        admin: true,

        expectedStatus: 409,
      }
    )

    pass('Duplicate skill rejected')

    await request(path, {
      method: 'PATCH',

      body: {
        slug: 'changed-slug',
      },

      admin: true,

      expectedStatus: 400,
    })

    pass('Skill slug modification rejected')
  }

  if (resource.name === 'experiences') {
    await request(path, {
      method: 'PATCH',

      body: {
        endDate: '2026-06-01',
      },

      admin: true,

      expectedStatus: 400,
    })

    pass('Invalid current employment date rejected')

    await request(path, {
      method: 'PATCH',

      body: {
        isCurrent: false,

        endDate: '2025-01-01',
      },

      admin: true,

      expectedStatus: 400,
    })

    pass('Reversed employment dates rejected')

    const {
      default: mongoose,
    } = await import('mongoose')

    const {
      Project,
    } = await import('../models/index.js')

    let missingProjectId

    do {
      missingProjectId =
        new mongoose.Types.ObjectId()
    } while (
      await Project.exists({
        _id: missingProjectId,
      })
    )

    await request(path, {
      method: 'PATCH',

      body: {
        relatedProjects: [
          String(missingProjectId),
        ],
      },

      admin: true,

      expectedStatus: 400,
    })

    pass('Nonexistent related project rejected')
  }

  if (resource.name === 'educations') {
    await request(path, {
      method: 'PATCH',

      body: {
        endYear: 2020,
      },

      admin: true,

      expectedStatus: 400,
    })

    pass('Reversed education years rejected')
  }
}

// ========================================
// RESOURCE LIFECYCLE
// ========================================

async function checkResource(resource) {
  console.log(
    `\nChecking ${resource.name}...`
  )

  const id =
    await createRecord(resource)

  const path =
    `/admin/${resource.name}/${id}`

  // Draft privacy

  await checkVisibility(
    resource,
    false
  )

  pass(`${resource.name}: draft hidden from public`)

  // Unauthorized update

  await request(path, {
    method: 'PATCH',

    body: resource.update,

    expectedStatus: 401,
  })

  pass(`${resource.name}: unauthorized update blocked`)

  // Read

  const read = await request(path, {
    admin: true,
  })

  assert.equal(read.data._id, id)

  pass(`${resource.name}: individual record retrieved`)

  // Update

  await request(path, {
    method: 'PATCH',

    body: resource.update,

    admin: true,
  })

  const updated =
    await resource.Model.findById(id)

  for (
    const [key, value] of
    Object.entries(resource.update)
  ) {
    assert.equal(
      updated[key],
      value
    )
  }

  pass(`${resource.name}: update persisted in MongoDB`)

  // Invalid operations

  await checkBusinessRules(
    resource,
    id
  )

  // Publish

  await request(
    `${path}/publish`,
    {
      method: 'PATCH',
      admin: true,
    }
  )

  const published =
    await resource.Model.findById(id)

  assert.equal(
    published.publicationStatus,
    'published'
  )

  pass(`${resource.name}: publication persisted`)

  await checkVisibility(
    resource,
    true
  )

  pass(`${resource.name}: published record visible`)

  // Reject deletion before archive

  await request(path, {
    method: 'DELETE',

    admin: true,

    expectedStatus: 409,
  })

  assert.ok(
    await resource.Model.exists({
      _id: id,
    })
  )

  pass(`${resource.name}: published deletion blocked`)

  // Return to draft

  await request(
    `${path}/draft`,
    {
      method: 'PATCH',
      admin: true,
    }
  )

  const draft =
    await resource.Model.findById(id)

  assert.equal(
    draft.publicationStatus,
    'draft'
  )

  await checkVisibility(
    resource,
    false
  )

  pass(`${resource.name}: return to draft verified`)

  // Archive

  await request(
    `${path}/archive`,
    {
      method: 'PATCH',
      admin: true,
    }
  )

  const archived =
    await resource.Model.findById(id)

  assert.equal(
    archived.publicationStatus,
    'archived'
  )

  await checkVisibility(
    resource,
    false
  )

  pass(`${resource.name}: archived record hidden`)

  // Delete

  await request(path, {
    method: 'DELETE',

    admin: true,
  })

  assert.equal(
    await resource.Model.findById(id),
    null
  )

  pass(`${resource.name}: archived record deleted`)
}

// ========================================
// SAFE CLEANUP
// ========================================

async function cleanup() {
  console.log('\nCleaning diagnostic records...')

  for (const resource of resources) {
    // Exact unique marker for this run only.

    const filter = {
      [resource.markerField]: marker,
    }

    const result =
      await resource.Model.deleteMany(
        filter
      )

    const remaining =
      await resource.Model.countDocuments(
        filter
      )

    assert.equal(remaining, 0)

    console.log(
      `${resource.name}: removed ${result.deletedCount}, remaining ${remaining}`
    )
  }

  for (const item of createdRecords) {
    assert.equal(
      await item.resource.Model.findById(
        item.id
      ),
      null
    )
  }

  console.log(
    'Temporary records removed: YES'
  )
}

// ========================================
// MAIN DIAGNOSTIC
// ========================================

async function main() {
  let connected = false

  console.log(
    '\nPortfolio V2 — Content API Diagnostics'
  )

  console.log(`Run ID: ${runId}`)

  try {
    validateEnvironment()

    const readiness = await request(
      '/health/ready'
    )

    assert.equal(
      readiness.data.database.reachable,
      true
    )

    await connectDatabase()

    connected = true

    pass('Development database reachable')

    adminSession = await createLiveAdminSession(baseUrl)
    console.log('[PASS] Administrator JWT session established')

    for (const resource of resources) {
      await checkResource(resource)
    }

    console.log(
      `\nSuccessful checks: ${passedChecks}`
    )
  } catch (error) {
    console.error(
      '\nDiagnostics failed:',
      error.name
    )

    if (['AssertionError', 'DiagnosticAuthError'].includes(error.name)) {
      console.error(error.message)
    }

    process.exitCode = 1
  } finally {
    if (connected) {
      try {
        await cleanup()
      } catch (error) {
        console.error(
          'Cleanup failed:',
          error.name
        )

        console.error(
          `Diagnostic marker: ${marker}`
        )

        process.exitCode = 1
      }
    }

    try {
      await closeLiveAdminSession(adminSession)
    } catch (error) {
      console.error('Diagnostic logout failed:', error.name)
      if (error.name === 'DiagnosticAuthError') console.error(error.message)
      process.exitCode = 1
    }

    try {
      await disconnectDatabase()
    } catch (error) {
      console.error(
        'Disconnect failed:',
        error.name
      )

      process.exitCode = 1
    }
  }

  console.log(
    process.exitCode
      ? '\nFINAL RESULT: FAILED'
      : '\nFINAL RESULT: PASSED'
  )
}

await main()