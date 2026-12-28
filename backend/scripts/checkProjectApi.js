import 'dotenv/config'

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'

import app from '../app.js'

import {
  DiagnosticAuthError,
  requireDiagnosticCredentials,
  createLiveAdminSession,
  closeLiveAdminSession,
} from './adminSession.js'

import { env } from '../config/env.js'

import {
  connectDatabase,
  disconnectDatabase,
} from '../config/database.js'

import { Project } from '../models/index.js'

let server
let baseUrl
let projectId
let adminSession

const diagnosticSlug =
  `api-diagnostic-${randomUUID()}`

// ========================================
// HTTP REQUEST HELPER
// ========================================

async function request(
  path,
  {
    method = 'GET',
    body,
    admin = false,
  } = {}
) {
  const headers = {}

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
      signal: AbortSignal.timeout(15000),
    }
  )

  return {
    status: response.status,
    body: await response.json(),
  }
}

function verifyStatus(result, expected, label) {
  assert.equal(
    result.status,
    expected,
    `${label}: expected HTTP ${expected}, received ${result.status}`
  )

  console.log(`[PASS] ${label}`)
}

// ========================================
// LIVE API CHECK
// ========================================

async function checkProjectApi() {
  try {
    if (
      env.NODE_ENV !== 'development' ||
      env.MONGODB_DB_NAME !== 'portfolio_v2'
    ) {
      throw new Error(
        'Diagnostic requires the development database.'
      )
    }

    requireDiagnosticCredentials()

    console.log('Connecting to MongoDB...')

    await connectDatabase()

    await Project.createIndexes()

    // Start a temporary loopback-only HTTP server.
    server = app.listen(0, '127.0.0.1')

    await once(server, 'listening')

    baseUrl =
      `http://127.0.0.1:${server.address().port}/api`

    console.log('')
    adminSession = await createLiveAdminSession(baseUrl)
    console.log('[PASS] Administrator JWT session established')

    console.log('Running live Project API verification...')
    console.log('')

    // ====================================
    // SECURITY
    // ====================================

    const unauthorized = await request(
      '/admin/projects'
    )

    verifyStatus(
      unauthorized,
      401,
      'Unauthorized admin request rejected'
    )

    // ====================================
    // CREATE DRAFT
    // ====================================

    const payload = {
      title: 'Temporary API Diagnostic',

      slug: diagnosticSlug,

      shortDescription:
        'Temporary Project API verification.',

      description:
        'A temporary project used to verify API operations.',

      category: 'other',

      technologies: [
        'MongoDB',
        'Express',
      ],

      featured: true,

      status: 'in-progress',
    }

    const created = await request(
      '/admin/projects',
      {
        method: 'POST',
        body: payload,
        admin: true,
      }
    )

    verifyStatus(created, 201, 'Create draft project')

    projectId = created.body.data._id

    assert.ok(projectId)

    assert.equal(
      created.body.data.publicationStatus,
      'draft'
    )

    // ====================================
    // DRAFT PRIVACY
    // ====================================

    const privateProject = await request(
      `/projects/${diagnosticSlug}`
    )

    verifyStatus(
      privateProject,
      404,
      'Draft project hidden from public details'
    )

    const draftList = await request(
      `/projects?search=${diagnosticSlug}`
    )

    assert.equal(draftList.status, 200)

    const hiddenDraft = await request(
      '/projects?search=Temporary%20API%20Diagnostic'
    )

    assert.equal(hiddenDraft.status, 200)

    assert.ok(
      !hiddenDraft.body.data.projects.some(
        (project) => project._id === projectId
      )
    )

    console.log('[PASS] Draft project hidden from public listing')

    // ====================================
    // ADMIN READ
    // ====================================

    const adminProject = await request(
      `/admin/projects/${projectId}`,
      { admin: true }
    )

    verifyStatus(
      adminProject,
      200,
      'Read private project as administrator'
    )

    // ====================================
    // DUPLICATE SLUG
    // ====================================

    const duplicate = await request(
      '/admin/projects',
      {
        method: 'POST',
        body: payload,
        admin: true,
      }
    )

    verifyStatus(
      duplicate,
      409,
      'Duplicate slug rejected'
    )

    // ====================================
    // UPDATE
    // ====================================

    const updated = await request(
      `/admin/projects/${projectId}`,
      {
        method: 'PATCH',

        body: {
          title: 'Updated API Diagnostic',

          status: 'completed',

          links: {
            github: 'https://example.com/project',
          },
        },

        admin: true,
      }
    )

    verifyStatus(
      updated,
      200,
      'Update project'
    )

    assert.equal(
      updated.body.data.status,
      'completed'
    )

    assert.equal(
      updated.body.data.slug,
      diagnosticSlug
    )

    // ====================================
    // VALIDATION
    // ====================================

    const invalidDates = await request(
      `/admin/projects/${projectId}`,
      {
        method: 'PATCH',

        body: {
          startDate: '2026-12-20',
          endDate: '2026-12-01',
        },

        admin: true,
      }
    )

    verifyStatus(
      invalidDates,
      400,
      'Invalid project dates rejected'
    )

    // ====================================
    // DELETE PROTECTION
    // ====================================

    const prematureDelete = await request(
      `/admin/projects/${projectId}`,
      {
        method: 'DELETE',
        admin: true,
      }
    )

    verifyStatus(
      prematureDelete,
      409,
      'Deletion requires archived status'
    )

    // ====================================
    // PUBLISH
    // ====================================

    const published = await request(
      `/admin/projects/${projectId}/publish`,
      {
        method: 'PATCH',
        admin: true,
      }
    )

    verifyStatus(
      published,
      200,
      'Publish project'
    )

    assert.equal(
      published.body.data.publicationStatus,
      'published'
    )

    assert.ok(published.body.data.publishedAt)

    // ====================================
    // PUBLIC DETAILS
    // ====================================

    const publicProject = await request(
      `/projects/${diagnosticSlug}`
    )

    verifyStatus(
      publicProject,
      200,
      'Published project publicly accessible'
    )

    // ====================================
    // SEARCH AND FILTER
    // ====================================

    const filtered = await request(
      '/projects?search=Updated%20API%20Diagnostic&category=other&limit=50'
    )

    verifyStatus(
      filtered,
      200,
      'Search and category filtering'
    )

    assert.ok(
      filtered.body.data.projects.some(
        (project) => project._id === projectId
      )
    )

    // ====================================
    // FEATURED
    // ====================================

    const featured = await request(
      '/projects/featured?limit=12'
    )

    verifyStatus(
      featured,
      200,
      'Featured project endpoint'
    )

    // ====================================
    // RETURN TO DRAFT
    // ====================================

    const draft = await request(
      `/admin/projects/${projectId}/draft`,
      {
        method: 'PATCH',
        admin: true,
      }
    )

    verifyStatus(
      draft,
      200,
      'Return project to draft'
    )

    assert.equal(
      draft.body.data.publicationStatus,
      'draft'
    )

    const hiddenAgain = await request(
      `/projects/${diagnosticSlug}`
    )

    verifyStatus(
      hiddenAgain,
      404,
      'Unpublished project hidden'
    )

    // ====================================
    // ARCHIVE
    // ====================================

    const archived = await request(
      `/admin/projects/${projectId}/archive`,
      {
        method: 'PATCH',
        admin: true,
      }
    )

    verifyStatus(
      archived,
      200,
      'Archive project'
    )

    assert.equal(
      archived.body.data.publicationStatus,
      'archived'
    )

    const archivedPublic = await request(
      `/projects/${diagnosticSlug}`
    )

    verifyStatus(
      archivedPublic,
      404,
      'Archived project hidden'
    )

    // ====================================
    // DELETE
    // ====================================

    const deleted = await request(
      `/admin/projects/${projectId}`,
      {
        method: 'DELETE',
        admin: true,
      }
    )

    verifyStatus(
      deleted,
      200,
      'Delete archived project'
    )

    const remaining = await Project.findById(
      projectId
    )

    assert.equal(remaining, null)

    projectId = null

    console.log('')
    console.log('-----------------------------------')
    console.log('Project API Verification')
    console.log('-----------------------------------')
    console.log('Security: PASSED')
    console.log('CRUD operations: PASSED')
    console.log('Validation: PASSED')
    console.log('Publication workflow: PASSED')
    console.log('Public visibility: PASSED')
    console.log('Search and filtering: PASSED')
    console.log('Temporary project removed: YES')
    console.log('Result: PASSED')
    console.log('-----------------------------------')

  } catch (error) {
    console.error('Project API verification failed.')
    console.error('Error type:', error.name)

    if (['AssertionError', 'DiagnosticAuthError'].includes(error.name)) {
      console.error('Details:', error.message)
    }

    if (error.code) {
      console.error('Error code:', error.code)
    }

    process.exitCode = 1

  } finally {
    if (Project.db.readyState === 1) {
      try {
        // Remove only records belonging to this diagnostic.
        await Project.deleteMany({
          slug: diagnosticSlug,
        })
      } catch {
        console.error('Diagnostic cleanup failed.')
        console.error('Diagnostic slug:', diagnosticSlug)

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

    if (server) {
      await new Promise((resolve) => {
        server.close(resolve)
      })
    }

    try {
      await disconnectDatabase()
    } catch {
      console.error('Database disconnection failed.')

      process.exitCode = 1
    }
  }
}

await checkProjectApi()