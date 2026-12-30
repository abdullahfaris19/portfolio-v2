import test from 'node:test'

import assert from 'node:assert/strict'

import {
  adaptPublicEducation,
} from '../src/utils/publicContentAdapters.js'

import {
  adaptEducationContent,
  formatEducationPeriod,
  getSafeCredentialUrl,
  resolveEducationIcon,
} from '../src/utils/educationAdapter.js'

import {
  EducationCatalogError,
  loadEducationCatalog,
} from '../src/utils/educationCatalog.js'

import {
  buildPublicRequest,
  createPublicContentService,
} from '../src/services/publicContentService.js'

// ======================================
// TEST DATA
// ======================================

function rawRecord(overrides = {}) {
  return {
    _id: 'education-1',

    institution: 'University',

    qualification: 'BSc Information Technology',

    fieldOfStudy: 'Information Technology',

    type: 'degree',

    status: 'in-progress',

    startYear: 2024,

    endYear: 2027,

    publicationStatus: 'published',

    ...overrides,
  }
}

function record(overrides = {}) {
  return adaptPublicEducation(
    rawRecord(overrides)
  )
}

// ======================================
// ACADEMIC PERIOD TESTS
// ======================================

test('Degree shows expected completion without claiming graduation', () => {

  assert.equal(
    formatEducationPeriod(record()),
    '2024 — Expected 2027'
  )

  assert.equal(
    formatEducationPeriod(
      record({ startYear: null })
    ),
    'Expected graduation: 2027'
  )
})

test('Current study without end year shows Present', () => {

  assert.equal(
    formatEducationPeriod(
      record({ endYear: null })
    ),
    '2024 — Present'
  )
})

test('Completed qualification formats a year or range', () => {

  assert.equal(
    formatEducationPeriod(
      record({
        status: 'completed',
        startYear: 2024,
        endYear: 2024,
      })
    ),
    'Completed 2024'
  )

  assert.equal(
    formatEducationPeriod(
      record({ status: 'completed' })
    ),
    '2024 — 2027'
  )
})

test('Paused education never claims current study or graduation', () => {

  assert.equal(
    formatEducationPeriod(
      record({
        status: 'paused',
        endYear: null,
      })
    ),
    'Started 2024'
  )

  assert.equal(
    adaptEducationContent([
      record({ status: 'paused' }),
    ]).timeline[0].status,
    'Paused'
  )
})

test('Missing and reversed years are not invented', () => {

  assert.equal(
    formatEducationPeriod(
      record({
        startYear: null,
        endYear: null,
      })
    ),
    'Study period not provided'
  )

  assert.equal(
    formatEducationPeriod(
      record({
        startYear: 2028,
        endYear: 2027,
      })
    ),
    'Study period unavailable'
  )
})

// ======================================
// ICON TESTS
// ======================================

test('Known subjects and education types use existing icons', () => {

  assert.equal(
    resolveEducationIcon(record()),
    'graduation'
  )

  assert.equal(
    resolveEducationIcon(
      record({
        qualification: 'Cloud Accounting',
        type: 'diploma',
      })
    ),
    'cloud'
  )

  assert.equal(
    resolveEducationIcon(
      record({
        qualification: 'English Diploma',
        type: 'diploma',
      })
    ),
    'languages'
  )

  assert.equal(
    resolveEducationIcon(
      record({ type: 'school' })
    ),
    'school'
  )

  assert.equal(
    resolveEducationIcon(
      record({ type: 'certificate' })
    ),
    'award'
  )
})

// ======================================
// CREDENTIAL SECURITY
// ======================================

test('Credentials require HTTPS and reject embedded credentials', () => {

  assert.equal(
    getSafeCredentialUrl(
      'https://example.com/certificate'
    ),
    'https://example.com/certificate'
  )

  for (const value of [

    'javascript:alert(1)',

    'http://example.com/certificate',

    'https://user:pass@example.com/a',

    'invalid',

  ]) {

    assert.equal(
      getSafeCredentialUrl(value),
      null
    )
  }
})

// ======================================
// EDUCATION AND QUALIFICATIONS MAPPING
// ======================================

test('All records appear in timeline but only completed records in qualifications', () => {

  const result = adaptEducationContent([

    record(),

    record({
      _id: 'education-2',
      status: 'completed',
      type: 'diploma',
    }),

    record({
      _id: 'education-3',
      status: 'paused',
    }),
  ])

  assert.deepEqual(
    result.timeline.map(item => item.id),

    ['education-1', 'education-2', 'education-3']
  )

  assert.deepEqual(
    result.qualifications.map(item => item.id),

    ['education-2']
  )
})

test('Academic grades, achievements and credential information are preserved', () => {

  const {
    timeline,
    qualifications,
  } = adaptEducationContent([

    record({

      status: 'completed',

      grade: 'Distinction',

      achievements: [
        'Project award',
        'Project award',
        'Dean list',
      ],

      credentialUrl:
        'https://example.com/certificate',
    }),
  ])

  assert.equal(
    timeline[0].grade,
    'Distinction'
  )

  assert.deepEqual(
    timeline[0].highlights,
    ['Project award', 'Dean list']
  )

  assert.equal(
    qualifications[0].credentialUrl,
    'https://example.com/certificate'
  )

  assert.equal(
    qualifications[0].grade,
    'Distinction'
  )
})

test('A missing completion year does not reuse the start year', () => {

  const result = adaptEducationContent([

    record({

      status: 'completed',

      startYear: 2024,

      endYear: null,
    }),
  ])

  assert.equal(
    result.qualifications[0].date,
    'Completion year not provided'
  )
})

test('Empty API records do not insert static data', () => {

  assert.deepEqual(
    adaptEducationContent([]),

    {
      timeline: [],
      qualifications: [],
    }
  )
})

test('Non-public records are rejected by the public adapter', () => {

  for (const publicationStatus of [
    'draft',
    'archived',
  ]) {

    assert.throws(
      () => record({ publicationStatus })
    )
  }
})

// ======================================
// CATALOG PAGINATION TESTS
// ======================================

function pageResult(
  page,

  total,

  ids,

  limit = 2
) {

  return {

    items: ids.map(id => ({ id })),

    pagination: {

      page,

      limit,

      total,

      totalPages: Math.ceil(total / limit),
    },
  }
}

test('Catalogue loads all pages in server order', async () => {

  const calls = []

  const result = await loadEducationCatalog(

    async params => {

      calls.push(params)

      return params.page === 1

        ? pageResult(1, 3, ['a', 'b'])

        : pageResult(2, 3, ['c'])
    },

    { pageSize: 2 }
  )

  assert.deepEqual(
    result.items.map(item => item.id),
    ['a', 'b', 'c']
  )

  assert.equal(result.total, 3)

  assert.deepEqual(
    calls.map(call => call.page),
    [1, 2]
  )
})

test('Empty catalogue makes one request', async () => {

  let calls = 0

  const result = await loadEducationCatalog(

    async () => {

      calls++

      return pageResult(1, 0, [])
    },

    { pageSize: 2 }
  )

  assert.deepEqual(
    result,
    { items: [], total: 0 }
  )

  assert.equal(calls, 1)
})

test('Duplicate records and incomplete pages are rejected', async () => {

  await assert.rejects(

    loadEducationCatalog(
      async () => pageResult(1, 2, ['a', 'a']),
      { pageSize: 2 }
    ),

    EducationCatalogError
  )

  await assert.rejects(

    loadEducationCatalog(
      async () => pageResult(1, 2, ['a']),
      { pageSize: 2 }
    ),

    EducationCatalogError
  )
})

test('Catalogue rejects changed totals and excessive page counts', async () => {

  await assert.rejects(

    loadEducationCatalog(

      async ({ page }) =>

        page === 1

          ? pageResult(1, 3, ['a', 'b'])

          : pageResult(2, 4, ['c', 'd']),

      { pageSize: 2 }
    ),

    EducationCatalogError
  )

  await assert.rejects(

    loadEducationCatalog(

      async () => pageResult(1, 3, ['a', 'b']),

      {
        pageSize: 2,
        maxPages: 1,
      }
    ),

    EducationCatalogError
  )
})

// ======================================
// SERVICE REGISTRATION
// ======================================

test('Education catalogue is registered independently', () => {

  const request =
    buildPublicRequest('educationCatalog')

  assert.equal(
    request.resource,
    'educationCatalog'
  )

  assert.equal(
    request.key,
    'catalog:educations'
  )
})

// ======================================
// CACHE AND API INTEGRATION
// ======================================

test('Education catalogue uses the existing public cache', async () => {

  let requests = 0

  const service = createPublicContentService({

    baseUrl: 'https://example.com/api',

    fetchImpl: async (url, options) => {

      requests++

      const requestUrl = new URL(url)

      assert.equal(
        requestUrl.pathname,
        '/api/educations'
      )

      assert.equal(
        requestUrl.searchParams.get('limit'),
        '50'
      )

      assert.equal(
        requestUrl.searchParams.get('page'),
        '1'
      )

      assert.equal(
        options.credentials,
        'omit'
      )

      return new Response(

        JSON.stringify({

          success: true,

          data: {

            items: [rawRecord()],

            pagination: {

              page: 1,

              limit: 50,

              total: 1,

              totalPages: 1,
            },
          },
        }),

        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    },
  })

  try {

    const first =
      await service.get('educationCatalog')

    const second =
      await service.get('educationCatalog')

    assert.equal(first.items.length, 1)

    assert.deepEqual(first, second)

    assert.equal(requests, 1)

  } finally {

    service.clear()
  }
})