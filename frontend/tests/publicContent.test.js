import test from 'node:test'
import assert from 'node:assert/strict'

import {
  adaptPublicData,
  safePublicUrl,
} from '../src/utils/publicContentAdapters.js'

import {
  createPublicContentCache,
} from '../src/utils/publicContentCache.js'

import {
  buildPublicRequest,
  createPublicContentService,
} from '../src/services/publicContentService.js'

// ========================================
// TEST FIXTURES
// ========================================

const project = {
  _id: '507f1f77bcf86cd799439011',
  title: 'Test Portfolio',
  slug: 'test-portfolio',
  category: 'frontend',
  technologies: ['React', 'Node.js'],
}

const skill = {
  _id: '507f1f77bcf86cd799439012',
  name: 'React',
  category: 'frontend',
  level: 'intermediate',
}

const pagination = {
  page: 1,
  limit: 12,
  total: 1,
  totalPages: 1,
}

function json(data, status = 200) {
  return new Response(
    JSON.stringify({
      success: status < 400,
      data,
    }),

    {
      status,

      headers: {
        'Content-Type': 'application/json',
      },
    }
  )
}

function service(fetchImpl, options = {}) {
  return createPublicContentService({
    baseUrl: 'http://localhost:5000/api',
    fetchImpl,
    ...options,
  })
}

// ========================================
// DATA ADAPTER TESTS
// ========================================

test('Project lists normalize projects to items', () => {
  const result = adaptPublicData(
    'projects',

    {
      projects: [project],
      pagination,
    }
  )

  assert.equal(
    result.items[0].id,
    project._id
  )

  assert.equal(
    result.items[0].slug,
    project.slug
  )

  assert.equal(
    result.pagination.hasNextPage,
    false
  )
})

test('Skill lists normalize items', () => {
  const result = adaptPublicData(
    'skills',

    {
      items: [skill],
      pagination,
    }
  )

  assert.equal(
    result.items[0].name,
    'React'
  )
})

test('Empty collections are valid data', () => {
  const result = adaptPublicData(
    'educations',

    {
      items: [],

      pagination: {
        ...pagination,
        total: 0,
        totalPages: 0,
      },
    }
  )

  assert.deepEqual(result.items, [])

  assert.equal(
    result.pagination.total,
    0
  )
})

test('Malformed collections are rejected', () => {
  assert.throws(() =>
    adaptPublicData('projects', {
      items: [],
      pagination,
    })
  )

  assert.throws(() =>
    adaptPublicData('skills', {
      items: [],
      pagination: {},
    })
  )
})

test('Explicit drafts and archived records are rejected', () => {
  for (const publicationStatus of [
    'draft',
    'archived',
  ]) {
    assert.throws(() =>
      adaptPublicData('project', {
        ...project,
        publicationStatus,
      })
    )
  }
})

test('Public projections without status are accepted', () => {
  assert.equal(
    adaptPublicData(
      'project',
      project
    ).title,

    project.title
  )
})

test('Unknown and private fields are not copied', () => {
  const result = adaptPublicData(
    'project',

    {
      ...project,

      passwordHash: 'private',

      internalNotes: 'private',
    }
  )

  assert.equal(
    'passwordHash' in result,
    false
  )

  assert.equal(
    'internalNotes' in result,
    false
  )
})

test('URL validation rejects unsafe schemes and credentials', () => {
  assert.equal(
    safePublicUrl('javascript:alert(1)'),
    ''
  )

  assert.equal(
    safePublicUrl(
      'https://user:pass@example.com'
    ),
    ''
  )

  assert.equal(
    safePublicUrl(
      'https://example.com/demo'
    ),

    'https://example.com/demo'
  )
})

test('Unsafe gallery and external links are removed', () => {
  const result = adaptPublicData(
    'project',

    {
      ...project,

      gallery: [
        {
          url: 'javascript:alert(1)',
        },
        {
          url: 'https://example.com/image.webp',
        },
      ],

      links: {
        liveDemo: 'javascript:alert(1)',
      },
    }
  )

  assert.equal(
    result.gallery.length,
    1
  )

  assert.equal(
    result.links.liveDemo,
    ''
  )
})

test('Grouped skills normalize groups and counts', () => {
  const result = adaptPublicData(
    'groupedSkills',

    {
      groups: [
        {
          category: 'frontend',
          count: 99,
          skills: [skill],
        },
      ],
    }
  )

  assert.equal(result.total, 1)

  assert.equal(
    result.groups[0].count,
    1
  )
})

test('Experience dates and related IDs are normalized', () => {
  const result = adaptPublicData(
    'experiences',

    {
      items: [
        {
          _id: '507f1f77bcf86cd799439013',

          company: 'Example Company',

          role: 'Developer Intern',

          startDate: '2026-12-04',

          endDate: null,

          isCurrent: true,

          relatedProjects: [
            project._id,

            {
              _id: skill._id,

              publicationStatus: 'draft',
            },
          ],
        },
      ],

      pagination,
    }
  )

  assert.equal(
    result.items[0].startDate,
    '2026-12-04T00:00:00.000Z'
  )

  assert.equal(
    result.items[0].endDate,
    null
  )

  assert.deepEqual(
    result.items[0].relatedProjectIds,
    [project._id]
  )
})

test('Education years and credential are preserved', () => {
  const result = adaptPublicData(
    'educations',

    {
      items: [
        {
          _id: '507f1f77bcf86cd799439014',

          institution: 'Example University',

          qualification: 'BSc',

          startYear: 2023,
          endYear: 2027,

          credentialUrl:
            'https://example.com/certificate',
        },
      ],

      pagination,
    }
  )

  assert.equal(
    result.items[0].endYear,
    2027
  )

  assert.equal(
    result.items[0].credentialUrl,
    'https://example.com/certificate'
  )
})

// ========================================
// QUERY VALIDATION TESTS
// ========================================

test('Equivalent queries generate the same cache key', () => {
  const a = buildPublicRequest(
    'projects',

    {
      search: 'React',

      page: '1',
    }
  )

  const b = buildPublicRequest(
    'projects',

    {
      page: 1,

      search: 'React',

      limit: 12,
    }
  )

  assert.equal(a.key, b.key)
})

test('Search is URL encoded rather than interpreted as parameters', () => {
  const request = buildPublicRequest(
    'projects',

    {
      search: 'React & Node.js',
    }
  )

  const url = new URL(
    'https://example.com' + request.key
  )

  assert.equal(
    url.searchParams.get('search'),
    'React & Node.js'
  )
})

test('Public query cannot override publication status', () => {
  assert.throws(() =>
    buildPublicRequest('projects', {
      publicationStatus: 'draft',
    })
  )

  assert.throws(() =>
    buildPublicRequest('educations', {
      publicationStatus: 'archived',
    })
  )
})

test('Invalid routes, slugs and page sizes are rejected', () => {
  assert.throws(() =>
    buildPublicRequest('admin')
  )

  assert.throws(() =>
    buildPublicRequest('project', {
      slug: '../admin',
    })
  )

  assert.throws(() =>
    buildPublicRequest('projects', {
      limit: 51,
    })
  )

  assert.throws(() =>
    buildPublicRequest('featuredProjects', {
      limit: 13,
    })
  )
})

// ========================================
// CACHE TESTS
// ========================================

test('Cache reuses a fresh response and freezes its data', async () => {
  const cache = createPublicContentCache()

  let calls = 0

  const load = async () => ({
    items: [++calls],
  })

  const first = await cache.get(
    'key',
    load
  )

  const second = await cache.get(
    'key',
    load
  )

  assert.equal(calls, 1)

  assert.equal(first, second)

  assert.ok(
    Object.isFrozen(second.items)
  )
})

test('Simultaneous requests share one loader', async () => {
  const cache = createPublicContentCache()

  let calls = 0

  const load = async () => ++calls

  const result = await Promise.all([
    cache.get('key', load),

    cache.get('key', load),
  ])

  assert.deepEqual(result, [1, 1])
})

test('Cache reloads data after TTL expires', async () => {
  let time = 0
  let calls = 0

  const cache = createPublicContentCache({
    ttlMs: 30,

    now: () => time,
  })

  const load = async () => ++calls

  assert.equal(
    await cache.get('key', load),
    1
  )

  time = 30

  assert.equal(
    await cache.get('key', load),
    2
  )
})

test('Failed requests are not cached', async () => {
  const cache = createPublicContentCache()

  await assert.rejects(
    cache.get('key', async () => {
      throw new Error('failed')
    })
  )

  assert.equal(
    await cache.get(
      'key',
      async () => 'ok'
    ),

    'ok'
  )
})

test('Old responses cannot repopulate an invalidated cache', async () => {
  const cache = createPublicContentCache()

  let finish

  const promise = cache.get(
    'key',

    () => new Promise((resolve) => {
      finish = resolve
    })
  )

  const rejected = assert.rejects(
    promise,

    { name: 'AbortError' }
  )

  await Promise.resolve()

  cache.invalidate('key')

  assert.equal(
    await cache.get(
      'key',
      async () => 'new'
    ),

    'new'
  )

  finish('old')

  await rejected

  assert.equal(
    await cache.get(
      'key',
      async () => 'unexpected'
    ),

    'new'
  )
})

test('Cache evicts least recently used entries', async () => {
  const cache = createPublicContentCache({
    maxEntries: 2,
  })

  await cache.get('a', async () => 'a')

  await cache.get('b', async () => 'b')

  await cache.get('a', async () => 'a')

  await cache.get('c', async () => 'c')

  assert.ok(cache.isFresh('a'))

  assert.equal(
    cache.isFresh('b'),
    false
  )
})

// ========================================
// PUBLIC API SERVICE TESTS
// ========================================

test('Service sends anonymous read-only GET requests', async () => {
  let request

  const api = service(
    async (url, options) => {
      request = {
        url,
        options,
      }

      return json({
        projects: [project],

        pagination,
      })
    }
  )

  await api.get('projects')

  assert.match(
    request.url,
    /\/api\/projects\?/
  )

  assert.equal(
    request.options.method,
    'GET'
  )

  assert.equal(
    request.options.credentials,
    'omit'
  )

  assert.deepEqual(
    request.options.headers,

    { Accept: 'application/json' }
  )

  assert.equal(
    request.options.cache,
    'no-store'
  )
})

test('Service maps HTTP not-found and rate-limit errors', async () => {
  for (const [status, kind] of [
    [404, 'not-found'],
    [429, 'rate-limit'],
  ]) {
    const api = service(
      async () => json(null, status)
    )

    await assert.rejects(
      api.get('project', {
        slug: project.slug,
      }),

      {
        kind,
        status,
      }
    )
  }
})

test('Non-JSON or invalid response envelopes are rejected', async () => {
  const html = service(
    async () =>
      new Response('<html></html>')
  )

  await assert.rejects(
    html.get('projects'),

    { kind: 'format' }
  )

  const malformed = service(
    async () =>
      json({ wrong: true })
  )

  await assert.rejects(
    malformed.get('projects'),

    { kind: 'format' }
  )
})

test('Network failure is not converted into an empty list', async () => {
  const api = service(
    async () => {
      throw new Error('offline')
    }
  )

  await assert.rejects(
    api.get('skills'),

    { kind: 'network' }
  )
})

test('Timed-out requests report a timeout', async () => {
  const api = service(
    async (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener(
          'abort',

          () => reject(
            new Error('abort')
          ),

          { once: true }
        )
      }),

    {
      timeoutMs: 10,
    }
  )

  await assert.rejects(
    api.get('projects'),

    { kind: 'timeout' }
  )
})

test('Explicit refresh evicts the cached response', async () => {
  let calls = 0

  const api = service(async () => {
    calls += 1

    return json({
      projects: [project],
      pagination,
    })
  })

  await api.get('projects')

  await api.get('projects')

  api.evict('projects')

  await api.get('projects')

  assert.equal(calls, 2)
})

test('Invalid production API configuration fails without a request', async () => {
  const api = service(
    async () => {
      assert.fail('Unexpected fetch')
    },

    {
      baseUrl: '',
    }
  )

  await assert.rejects(
    api.get('projects'),

    { kind: 'config' }
  )
})