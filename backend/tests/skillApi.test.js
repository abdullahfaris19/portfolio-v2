import {
  before,
  after,
  test,
} from 'node:test'

import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = ''
process.env.ENABLE_DEV_ADMIN_API = 'true'
process.env.DEV_ADMIN_API_KEY = 'b'.repeat(64)

const {
  createSkillController,
} = await import(
  '../controllers/skillController.js'
)

const {
  createSkillRouter,
  createAdminSkillRouter,
} = await import(
  '../routes/skillRoutes.js'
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

const skillId = '507f1f77bcf86cd799439011'

const validSkill = {
  name: 'React',

  category: 'frontend',

  level: 'intermediate',

  color: '#61DAFB',
}

const publishedSkill = {
  ...validSkill,

  _id: skillId,

  slug: 'react',

  publicationStatus: 'published',
}

const calls = []

// ========================================
// MOCK SERVICE
// ========================================

const mockService = {
  async listRecords(query, publicOnly) {
    calls.push({
      query,
      publicOnly,
    })

    return {
      items: [publishedSkill],

      pagination: {
        page: query.page,
        limit: query.limit,
        total: 1,
        totalPages: 1,
      },
    }
  },

  async getGroupedSkills(query) {
    calls.push({ query })

    return {
      total: 1,

      groups: [
        {
          category: 'frontend',
          count: 1,
          skills: [publishedSkill],
        },
      ],

      limit: 500,
    }
  },

  async getRecordById(id) {
    if (id !== skillId) {
      throw new ApiError(
        404,
        'Skill not found.'
      )
    }

    return publishedSkill
  },

  async createRecord(data) {
    if (data.slug === 'duplicate') {
      throw new ApiError(
        409,
        'Skill already exists.'
      )
    }

    return {
      ...data,

      _id: skillId,

      publicationStatus: 'draft',
    }
  },

  async updateRecord(id, data) {
    return {
      ...publishedSkill,
      ...data,
      _id: id,
    }
  },

  async publishRecord(id) {
    return {
      _id: id,
      publicationStatus: 'published',
    }
  },

  async archiveRecord(id) {
    return {
      _id: id,
      publicationStatus: 'archived',
    }
  },

  async draftRecord(id) {
    return {
      _id: id,
      publicationStatus: 'draft',
    }
  },

  async deleteRecord(id) {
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
  createSkillController(mockService)

const app = express()

app.use(express.json())

app.use(
  '/api/skills',
  createSkillRouter(controller)
)

app.use(
  '/api/admin/skills',
  createAdminSkillRouter(controller)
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
    admin = false,
    key = 'b'.repeat(64),
  } = {}
) {
  const headers = {}

  if (admin) {
    headers['X-Dev-Admin-Key'] = key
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
    }
  )

  return {
    status: response.status,
    body: await response.json(),
  }
}

// ========================================
// PUBLIC TESTS
// ========================================

test('Public skills returns 200', async () => {
  const result = await request('/api/skills')

  assert.equal(result.status, 200)

  assert.equal(
    result.body.success,
    true
  )

  assert.equal(
    calls.at(-1).publicOnly,
    true
  )
})

test('Skills supports category and level filters', async () => {
  const result = await request(
    '/api/skills?category=frontend&level=intermediate'
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.category,
    'frontend'
  )

  assert.equal(
    calls.at(-1).query.level,
    'intermediate'
  )
})

test('Skills supports pagination', async () => {
  const result = await request(
    '/api/skills?page=2&limit=5'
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

test('Skills rejects invalid category', async () => {
  const result = await request(
    '/api/skills?category=invalid'
  )

  assert.equal(result.status, 400)
})

test('Skills rejects invalid level', async () => {
  const result = await request(
    '/api/skills?level=invalid'
  )

  assert.equal(result.status, 400)
})

test('Skills rejects excessive pagination limit', async () => {
  const result = await request(
    '/api/skills?limit=1000'
  )

  assert.equal(result.status, 400)
})

test('Public skills rejects publication override', async () => {
  const result = await request(
    '/api/skills?publicationStatus=draft'
  )

  assert.equal(result.status, 400)
})

test('Grouped skills returns categories', async () => {
  const result = await request(
    '/api/skills/grouped'
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.groups[0].category,
    'frontend'
  )
})

test('Grouped skills accepts featured filter', async () => {
  const result = await request(
    '/api/skills/grouped?featured=true'
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.featured,
    true
  )
})

// ========================================
// SECURITY TESTS
// ========================================

test('Admin skills requires key', async () => {
  const result = await request(
    '/api/admin/skills'
  )

  assert.equal(result.status, 401)
})

test('Admin skills rejects incorrect key', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      admin: true,
      key: 'incorrect',
    }
  )

  assert.equal(result.status, 401)
})

test('Admin skills accepts correct key', async () => {
  const result = await request(
    '/api/admin/skills',
    { admin: true }
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).publicOnly,
    false
  )
})

test('Disabled admin skills API returns 404', async () => {
  const previous =
    process.env.ENABLE_DEV_ADMIN_API

  try {
    process.env.ENABLE_DEV_ADMIN_API =
      'false'

    const result = await request(
      '/api/admin/skills',
      { admin: true }
    )

    assert.equal(result.status, 404)
  } finally {
    process.env.ENABLE_DEV_ADMIN_API =
      previous
  }
})

test('Unauthorized skill creation is rejected', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',
      body: validSkill,
    }
  )

  assert.equal(result.status, 401)
})

// ========================================
// ADMIN CRUD TESTS
// ========================================

test('Admin supports draft filter', async () => {
  const result = await request(
    '/api/admin/skills?publicationStatus=draft',
    { admin: true }
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.publicationStatus,
    'draft'
  )
})

test('Admin creates draft skill', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',
      body: validSkill,
      admin: true,
    }
  )

  assert.equal(result.status, 201)

  assert.equal(
    result.body.data.publicationStatus,
    'draft'
  )
})

test('Skill creation requires name', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',
      body: {
        category: 'frontend',
      },
      admin: true,
    }
  )

  assert.equal(result.status, 400)
})

test('Skill creation rejects invalid color', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',

      body: {
        ...validSkill,
        color: 'invalid',
      },

      admin: true,
    }
  )

  assert.equal(result.status, 400)
})

test('Skill creation rejects unsafe URL', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',

      body: {
        ...validSkill,
        iconUrl: 'javascript:alert(1)',
      },

      admin: true,
    }
  )

  assert.equal(result.status, 400)
})

test('Skill creation rejects publication override', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',

      body: {
        ...validSkill,
        publicationStatus: 'published',
      },

      admin: true,
    }
  )

  assert.equal(result.status, 400)
})

test('Duplicate skill returns 409', async () => {
  const result = await request(
    '/api/admin/skills',
    {
      method: 'POST',

      body: {
        ...validSkill,
        slug: 'duplicate',
      },

      admin: true,
    }
  )

  assert.equal(result.status, 409)
})

test('Admin retrieves individual skill', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}`,
    { admin: true }
  )

  assert.equal(result.status, 200)
})

test('Invalid skill ID returns 400', async () => {
  const result = await request(
    '/api/admin/skills/invalid-id',
    { admin: true }
  )

  assert.equal(result.status, 400)
})

test('Missing skill returns 404', async () => {
  const result = await request(
    '/api/admin/skills/507f1f77bcf86cd799439012',
    { admin: true }
  )

  assert.equal(result.status, 404)
})

test('Admin updates skill proficiency', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}`,
    {
      method: 'PATCH',

      body: {
        level: 'advanced',
      },

      admin: true,
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.level,
    'advanced'
  )
})

test('Empty skill update is rejected', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}`,
    {
      method: 'PATCH',
      body: {},
      admin: true,
    }
  )

  assert.equal(result.status, 400)
})

test('Skill slug cannot be updated', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}`,
    {
      method: 'PATCH',

      body: {
        slug: 'changed-slug',
      },

      admin: true,
    }
  )

  assert.equal(result.status, 400)
})

test('Admin publishes skill', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}/publish`,
    {
      method: 'PATCH',
      admin: true,
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.publicationStatus,
    'published'
  )
})

test('Admin archives skill', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}/archive`,
    {
      method: 'PATCH',
      admin: true,
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.publicationStatus,
    'archived'
  )
})

test('Admin returns skill to draft', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}/draft`,
    {
      method: 'PATCH',
      admin: true,
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.publicationStatus,
    'draft'
  )
})

test('Admin deletes skill', async () => {
  const result = await request(
    `/api/admin/skills/${skillId}`,
    {
      method: 'DELETE',
      admin: true,
    }
  )

  assert.equal(result.status, 200)

  assert.equal(
    result.body.data.deleted,
    true
  )
})