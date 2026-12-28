import {
  before,
  after,
  test,
} from 'node:test'

import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import cookieParser from 'cookie-parser'

// ========================================
// TEST ENVIRONMENT
// ========================================

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = ''

const { createTestAdminAuth } = await import(
  './helpers/adminSession.js'
)

const testAuth = createTestAdminAuth({
  legacyKey: 'c'.repeat(64),
})

// ========================================
// DYNAMIC IMPORTS
// ========================================

const {
  createExperienceController,
} = await import(
  '../controllers/experienceController.js'
)

const {
  createEducationController,
} = await import(
  '../controllers/educationController.js'
)

const {
  createExperienceRouter,
  createAdminExperienceRouter,
} = await import(
  '../routes/experienceRoutes.js'
)

const {
  createEducationRouter,
  createAdminEducationRouter,
} = await import(
  '../routes/educationRoutes.js'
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
// FIXTURES
// ========================================

const recordId =
  '507f1f77bcf86cd799439011'

const missingId =
  '507f1f77bcf86cd799439012'

const experienceFixture = {
  company: 'Example Company',

  role: 'Developer Intern',

  employmentType: 'internship',

  startDate: '2026-12-04',

  isCurrent: true,

  workMode: 'remote',
}

const educationFixture = {
  institution: 'Example University',

  qualification: 'Bachelor of Science',

  type: 'degree',

  startYear: 2023,

  endYear: 2027,

  status: 'in-progress',
}

const calls = []

// ========================================
// REUSABLE MOCK SERVICE
// ========================================

function createMockService(
  resource,
  fixture
) {
  const publishedRecord = {
    ...fixture,

    _id: recordId,

    publicationStatus: 'published',
  }

  return {
    async listRecords(query, publicOnly) {
      calls.push({
        resource,
        query,
        publicOnly,
      })

      return {
        items: [publishedRecord],

        pagination: {
          page: query.page,
          limit: query.limit,
          total: 1,
          totalPages: 1,
        },
      }
    },

    async getRecordById(id) {
      if (id !== recordId) {
        throw new ApiError(
          404,
          'Record not found.'
        )
      }

      return publishedRecord
    },

    async createRecord(data) {
      calls.push({
        resource,
        data,
      })

      return {
        ...data,

        _id: recordId,

        publicationStatus: 'draft',
      }
    },

    async updateRecord(id, data) {
      return {
        ...publishedRecord,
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
}

// ========================================
// TEST APPLICATION
// ========================================

const experienceController =
  createExperienceController(
    createMockService(
      'experiences',
      experienceFixture
    )
  )

const educationController =
  createEducationController(
    createMockService(
      'educations',
      educationFixture
    )
  )

const app = express()

app.use(express.json())

app.use(cookieParser())

app.use(
  '/api/experiences',
  createExperienceRouter(
    experienceController
  )
)

app.use(
  '/api/admin/experiences',
  createAdminExperienceRouter(
    experienceController,
    testAuth.guard
  )
)

app.use(
  '/api/educations',
  createEducationRouter(
    educationController
  )
)

app.use(
  '/api/admin/educations',
  createAdminEducationRouter(
    educationController,
    testAuth.guard
  )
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
// RESOURCE CONFIGURATION
// ========================================

const resources = [
  {
    name: 'experiences',

    fixture: experienceFixture,

    requiredField: 'company',

    update: {
      role: 'Software Developer Intern',
    },

    filter: 'employmentType=internship',

    filterField: 'employmentType',

    filterValue: 'internship',

    invalidFilter:
      'employmentType=invalid',
  },

  {
    name: 'educations',

    fixture: educationFixture,

    requiredField: 'institution',

    update: {
      status: 'completed',
    },

    filter: 'type=degree',

    filterField: 'type',

    filterValue: 'degree',

    invalidFilter: 'type=invalid',
  },
]

// ========================================
// SHARED API TESTS
// ========================================

for (const resource of resources) {
  const publicPath =
    `/api/${resource.name}`

  const adminPath =
    `/api/admin/${resource.name}`

  test(`${resource.name}: public list returns 200`, async () => {
    const result =
      await request(publicPath)

    assert.equal(result.status, 200)

    assert.equal(
      calls.at(-1).publicOnly,
      true
    )
  })

  test(`${resource.name}: pagination works`, async () => {
    const result = await request(
      `${publicPath}?page=2&limit=5`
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

  test(`${resource.name}: filtering works`, async () => {
    const result = await request(
      `${publicPath}?${resource.filter}`
    )

    assert.equal(result.status, 200)

    assert.equal(
      calls.at(-1).query[
        resource.filterField
      ],
      resource.filterValue
    )
  })

  test(`${resource.name}: invalid filter rejected`, async () => {
    const result = await request(
      `${publicPath}?${resource.invalidFilter}`
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: public publication override rejected`, async () => {
    const result = await request(
      `${publicPath}?publicationStatus=draft`
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: excessive limit rejected`, async () => {
    const result = await request(
      `${publicPath}?limit=1000`
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: admin session required`, async () => {
    const result =
      await request(adminPath)

    assert.equal(result.status, 401)
  })

  test(`${resource.name}: invalid JWT rejected`, async () => {
    const result = await request(
      adminPath,
      {
        auth: 'invalid',
      }
    )

    assert.equal(result.status, 401)
  })

  test(`${resource.name}: authorized admin list`, async () => {
    const result = await request(
      adminPath,
      { auth: 'valid' }
    )

    assert.equal(result.status, 200)

    assert.equal(
      calls.at(-1).publicOnly,
      false
    )
  })

  test(`${resource.name}: legacy administrator key is rejected`, async () => {
    const result = await request(
      adminPath,
      { auth: 'legacy' }
    )

    assert.equal(result.status, 401)
  })

  test(`${resource.name}: unauthorized creation rejected`, async () => {
    const result = await request(
      adminPath,
      {
        method: 'POST',
        body: resource.fixture,
      }
    )

    assert.equal(result.status, 401)
  })

  test(`${resource.name}: admin draft filter works`, async () => {
    const result = await request(
      `${adminPath}?publicationStatus=draft`,
      { auth: 'valid' }
    )

    assert.equal(result.status, 200)

    assert.equal(
      calls.at(-1).query.publicationStatus,
      'draft'
    )
  })

  test(`${resource.name}: creates draft record`, async () => {
    const result = await request(
      adminPath,
      {
        method: 'POST',
        body: resource.fixture,
        auth: 'valid',
      }
    )

    assert.equal(result.status, 201)

    assert.equal(
      result.body.data.publicationStatus,
      'draft'
    )
  })

  test(`${resource.name}: required field validated`, async () => {
    const body = {
      ...resource.fixture,
    }

    delete body[resource.requiredField]

    const result = await request(
      adminPath,
      {
        method: 'POST',
        body,
        auth: 'valid',
      }
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: mass assignment rejected`, async () => {
    const result = await request(
      adminPath,
      {
        method: 'POST',

        body: {
          ...resource.fixture,
          publicationStatus: 'published',
        },

        auth: 'valid',
      }
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: individual record retrieved`, async () => {
    const result = await request(
      `${adminPath}/${recordId}`,
      { auth: 'valid' }
    )

    assert.equal(result.status, 200)
  })

  test(`${resource.name}: invalid ID rejected`, async () => {
    const result = await request(
      `${adminPath}/invalid-id`,
      { auth: 'valid' }
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: missing record returns 404`, async () => {
    const result = await request(
      `${adminPath}/${missingId}`,
      { auth: 'valid' }
    )

    assert.equal(result.status, 404)
  })

  test(`${resource.name}: record update works`, async () => {
    const result = await request(
      `${adminPath}/${recordId}`,
      {
        method: 'PATCH',
        body: resource.update,
        auth: 'valid',
      }
    )

    assert.equal(result.status, 200)

    for (
      const [key, value] of
      Object.entries(resource.update)
    ) {
      assert.equal(
        result.body.data[key],
        value
      )
    }
  })

  test(`${resource.name}: empty update rejected`, async () => {
    const result = await request(
      `${adminPath}/${recordId}`,
      {
        method: 'PATCH',
        body: {},
        auth: 'valid',
      }
    )

    assert.equal(result.status, 400)
  })

  test(`${resource.name}: unknown update field rejected`, async () => {
    const result = await request(
      `${adminPath}/${recordId}`,
      {
        method: 'PATCH',

        body: {
          unknownField: 'invalid',
        },

        auth: 'valid',
      }
    )

    assert.equal(result.status, 400)
  })

  for (
    const [action, status] of [
      ['publish', 'published'],
      ['archive', 'archived'],
      ['draft', 'draft'],
    ]
  ) {
    test(`${resource.name}: ${action} action works`, async () => {
      const result = await request(
        `${adminPath}/${recordId}/${action}`,
        {
          method: 'PATCH',
          auth: 'valid',
        }
      )

      assert.equal(result.status, 200)

      assert.equal(
        result.body.data.publicationStatus,
        status
      )
    })
  }

  test(`${resource.name}: delete endpoint works`, async () => {
    const result = await request(
      `${adminPath}/${recordId}`,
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
}

// ========================================
// EXPERIENCE-SPECIFIC TESTS
// ========================================

test('Experience rejects invalid date format', async () => {
  const result = await request(
    '/api/admin/experiences',
    {
      method: 'POST',

      body: {
        ...experienceFixture,
        startDate: 'invalid-date',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Experience rejects invalid work mode', async () => {
  const result = await request(
    '/api/admin/experiences',
    {
      method: 'POST',

      body: {
        ...experienceFixture,
        workMode: 'invalid',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Experience rejects invalid related project ID', async () => {
  const result = await request(
    '/api/admin/experiences',
    {
      method: 'POST',

      body: {
        ...experienceFixture,
        relatedProjects: ['invalid-id'],
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Experience rejects duplicate project IDs', async () => {
  const result = await request(
    '/api/admin/experiences',
    {
      method: 'POST',

      body: {
        ...experienceFixture,

        relatedProjects: [
          recordId,
          recordId,
        ],
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Experience rejects unsafe website URL', async () => {
  const result = await request(
    '/api/admin/experiences',
    {
      method: 'POST',

      body: {
        ...experienceFixture,
        companyWebsite: 'javascript:alert(1)',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Experience accepts current employment filter', async () => {
  const result = await request(
    '/api/experiences?isCurrent=true'
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.isCurrent,
    true
  )
})

// ========================================
// EDUCATION-SPECIFIC TESTS
// ========================================

test('Education rejects invalid start year', async () => {
  const result = await request(
    '/api/admin/educations',
    {
      method: 'POST',

      body: {
        ...educationFixture,
        startYear: 1800,
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Education rejects invalid status', async () => {
  const result = await request(
    '/api/admin/educations',
    {
      method: 'POST',

      body: {
        ...educationFixture,
        status: 'invalid',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Education rejects unsafe credential URL', async () => {
  const result = await request(
    '/api/admin/educations',
    {
      method: 'POST',

      body: {
        ...educationFixture,
        credentialUrl: 'javascript:alert(1)',
      },

      auth: 'valid',
    }
  )

  assert.equal(result.status, 400)
})

test('Education accepts status filter', async () => {
  const result = await request(
    '/api/educations?status=in-progress'
  )

  assert.equal(result.status, 200)

  assert.equal(
    calls.at(-1).query.status,
    'in-progress'
  )
})

// Regression: a valid JWT is insufficient for a write without CSRF.
test('Experience creation requires CSRF protection', async () => {
  const callCount = calls.length

  const result = await request(
    '/api/admin/experiences',
    {
      method: 'POST',
      auth: 'no-csrf',
      body: experienceFixture,
    }
  )

  assert.equal(result.status, 403)
  assert.equal(calls.length, callCount)
})

// Regression: a valid JWT is insufficient for a write without CSRF.
test('Education creation requires CSRF protection', async () => {
  const callCount = calls.length

  const result = await request(
    '/api/admin/educations',
    {
      method: 'POST',
      auth: 'no-csrf',
      body: educationFixture,
    }
  )

  assert.equal(result.status, 403)
  assert.equal(calls.length, callCount)
})
