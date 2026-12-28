import {
  before,
  after,
  test,
} from 'node:test'

import cookieParser from 'cookie-parser'

import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = ''

const { createTestAdminAuth } = await import(
  './helpers/adminSession.js'
)

const testAuth = createTestAdminAuth({
  legacyKey: 'a'.repeat(64),
})


const {
  createProjectController,
} = await import(
  '../controllers/projectController.js'
)

const {
  createProjectRouter,
} = await import(
  '../routes/projectRoutes.js'
)

const {
  createAdminProjectRouter,
} = await import(
  '../routes/adminProjectRoutes.js'
)

const {
  notFound,
  errorHandler,
} = await import(
  '../middleware/errorMiddleware.js'
)

const {
  default: ApiError,
} = await import(
  '../utils/ApiError.js'
)

// ========================================
// TEST FIXTURES
// ========================================

const projectId = '507f1f77bcf86cd799439011'

const validProject = {
  title: 'Test Portfolio Project',

  shortDescription: 'A test project.',

  category: 'frontend',

  description: 'Detailed project description.',

  technologies: ['React', 'Node.js'],
}

const publishedProject = {
  ...validProject,

  _id: projectId,

  slug: 'test-portfolio-project',

  publicationStatus: 'published',
}

const calls = []

// ========================================
// INJECTED TEST SERVICE
// ========================================

const mockService = {
  async listProjects(query, publicOnly) {
    calls.push({
      method: 'listProjects',
      query,
      publicOnly,
    })

    return {
      projects: [publishedProject],

      pagination: {
        page: query.page,
        limit: query.limit,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }
  },

  async getFeaturedProjects(limit) {
    calls.push({
      method: 'featured',
      limit,
    })

    return [publishedProject]
  },

  async getProjectBySlug(slug) {
    if (slug !== publishedProject.slug) {
      throw new ApiError(404, 'Project not found.')
    }

    return publishedProject
  },

  async getProjectById(id) {
    return {
      ...publishedProject,
      _id: id,
    }
  },

  async createProject(data) {
    if (data.slug === 'duplicate-project') {
      throw new ApiError(
        409,
        'A project with this slug already exists.'
      )
    }

    return {
      ...data,
      _id: projectId,
      publicationStatus: 'draft',
    }
  },

  async updateProject(id, data) {
    return {
      ...publishedProject,
      ...data,
      _id: id,
    }
  },

  async publishProject(id) {
    return {
      _id: id,
      publicationStatus: 'published',
    }
  },

  async archiveProject(id) {
    return {
      _id: id,
      publicationStatus: 'archived',
    }
  },

  async draftProject(id) {
    return {
      _id: id,
      publicationStatus: 'draft',
    }
  },

  async deleteProject(id) {
    return {
      id,
      deleted: true,
    }
  },
}

// ========================================
// TEST APPLICATION
// ========================================

const controller =
  createProjectController(mockService)

const app = express()

app.use(express.json())

app.use(cookieParser())

app.use(
  '/api/projects',
  createProjectRouter(controller)
)

app.use(
  '/api/admin/projects',
  createAdminProjectRouter(controller, testAuth.guard)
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

// ========================================
// REQUEST HELPER
// ========================================

async function request(
  path,
  {
    method = 'GET',
    body,
    auth = 'none',
  } = {}
) {
  const headers = testAuth.headersFor(auth)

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
    }
  )

  return {
    status: response.status,
    body: await response.json(),
  }
}

// ========================================
// PUBLIC PROJECT TESTS
// ========================================

test('Public projects returns successful response', async () => {
  const result = await request('/api/projects')

  assert.equal(result.status, 200)
  assert.equal(result.body.success, true)
})

test('Public listing requests published projects only', async () => {
  await request('/api/projects')

  assert.equal(calls.at(-1).publicOnly, true)
})

test('Public listing supports pagination', async () => {
  const result = await request(
    '/api/projects?page=2&limit=5'
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.pagination.page,
    2
  )

  assert.equal(
    result.body.data.pagination.limit,
    5
  )
})

test('Public listing supports category filter', async () => {
  const result = await request(
    '/api/projects?category=frontend'
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.category,
    'frontend'
  )
})

test('Public listing supports search', async () => {
  const result = await request(
    '/api/projects?search=React'
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.search,
    'React'
  )
})

test('Public listing rejects excessive limit', async () => {
  const result = await request(
    '/api/projects?limit=500'
  )

  assert.equal(result.status, 400)
})

test('Public listing rejects invalid page', async () => {
  const result = await request(
    '/api/projects?page=0'
  )

  assert.equal(result.status, 400)
})

test('Public listing rejects invalid category', async () => {
  const result = await request(
    '/api/projects?category=invalid'
  )

  assert.equal(result.status, 400)
})

test('Public listing rejects publication status override', async () => {
  const result = await request(
    '/api/projects?publicationStatus=draft'
  )

  assert.equal(result.status, 400)
})

test('Featured route returns featured projects', async () => {
  const result = await request(
    '/api/projects/featured?limit=3'
  )

  assert.equal(result.status, 200)
  assert.equal(calls.at(-1).method, 'featured')
  assert.equal(calls.at(-1).limit, 3)
})

test('Project details returns matching slug', async () => {
  const result = await request(
    '/api/projects/test-portfolio-project'
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.slug,
    'test-portfolio-project'
  )
})

test('Unknown project returns 404', async () => {
  const result = await request(
    '/api/projects/missing-project'
  )

  assert.equal(result.status, 404)
})

// ========================================
// ADMIN SECURITY TESTS
// ========================================

test('Admin listing requires a session', async () => {
  const result = await request(
    '/api/admin/projects'
  )

  assert.equal(result.status, 401)
})

test('Admin listing rejects an invalid JWT', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      auth: 'invalid',
    }
  )

  assert.equal(result.status, 401)
})

test('Admin listing accepts a valid session', async () => {
  const result = await request(
    '/api/admin/projects',
    { auth: 'valid' }
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).publicOnly,
    false
  )
})

test('Legacy project administrator key is rejected', async () => {
  const result = await request(
    '/api/admin/projects',
    { auth: 'legacy' }
  )

  assert.equal(result.status, 401)
})

test('Unauthorized project creation is rejected', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',
      body: validProject,
    }
  )

  assert.equal(result.status, 401)
})

// ========================================
// ADMIN CRUD TESTS
// ========================================

test('Admin listing supports draft filter', async () => {
  const result = await request(
    '/api/admin/projects?publicationStatus=draft',
    { auth: 'valid' }
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.publicationStatus,
    'draft'
  )
})

test('Admin project creation returns 201', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',
      body: validProject,
      auth: 'valid',
    }
  )

  assert.equal(result.status, 201)

  assert.equal(
    result.body.data.publicationStatus,
    'draft'
  )
})

test('Project creation requires title', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',

      body: {
        shortDescription: 'Missing title.',
        category: 'frontend',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Project creation rejects publication override', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',

      body: {
        ...validProject,
        publicationStatus: 'published',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Project creation rejects unsafe URL', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',

      body: {
        ...validProject,

        links: {
          liveDemo: 'javascript:alert(1)',
        },
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Duplicate project slug returns 409', async () => {
  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',

      body: {
        ...validProject,
        slug: 'duplicate-project',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 409)
})

test('Admin project details returns project', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}`,
    { auth: 'valid' }
  )

  assert.equal(result.status, 200)
})

test('Invalid project ID returns 400', async () => {
  const result = await request(
    '/api/admin/projects/invalid-id',
    { auth: 'valid' }
  )

  assert.equal(result.status, 400)
})

test('Admin can update project title', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}`,
    {
      method: 'PATCH',

      body: {
        title: 'Updated Project Title',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.title,
    'Updated Project Title'
  )
})

test('Empty project update is rejected', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}`,
    {
      method: 'PATCH',
      body: {},
      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Project slug cannot be changed through update', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}`,
    {
      method: 'PATCH',

      body: {
        slug: 'changed-slug',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Admin can publish project', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}/publish`,
    {
      method: 'PATCH',
      auth: 'valid',
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.publicationStatus,
    'published'
  )
})

test('Admin can archive project', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}/archive`,
    {
      method: 'PATCH',
      auth: 'valid',
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.publicationStatus,
    'archived'
  )
})

test('Admin can return project to draft', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}/draft`,
    {
      method: 'PATCH',
      auth: 'valid',
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.publicationStatus,
    'draft'
  )
})

test('Admin delete returns successful response', async () => {
  const result = await request(
    `/api/admin/projects/${projectId}`,
    {
      method: 'DELETE',
      auth: 'valid',
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.deleted,
    true
  )
})

// Regression: a valid JWT is insufficient for a write without CSRF.
test('Project creation requires CSRF protection', async () => {
  const callCount = calls.length

  const result = await request(
    '/api/admin/projects',
    {
      method: 'POST',
      auth: 'no-csrf',
      body: validProject,
    }
  )

  assert.equal(result.status, 403)
  assert.equal(calls.length, callCount)
})
