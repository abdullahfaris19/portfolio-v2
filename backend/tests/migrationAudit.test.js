import test from 'node:test'

import assert from 'node:assert/strict'

import {
  mkdtemp,
  writeFile,
  rm,
} from 'node:fs/promises'

import { tmpdir } from 'node:os'

import path from 'node:path'

import {
  buildInventory,
  planMigration,
  fingerprint,
} from '../scripts/migration/inventory.js'

import {
  inspectMedia,
} from '../scripts/migration/mediaAudit.js'

import {
  readDatabaseSnapshot,
} from '../scripts/migration/readDatabase.js'

// ======================================
// TEST SOURCE DATA
// ======================================

function source(overrides = {}) {

  return {

    projects: [
      {
        slug: 'test-project',

        title: 'Test Project',

        description: 'A project.',

        image: 'cover.webp',
      },
    ],

    technologies: [
      {
        id: 'react',

        name: 'React',

        category: 'frontend',

        color: '#61DAFB',
      },
    ],

    experiences: [
      {
        id: 'intern',

        organization: 'Big Brains',

        role: 'Intern',

        startDate: '2026-12-04',
      },
    ],

    education: [
      {
        id: 'cloud-accounting',

        institution: 'Academy',

        qualification: 'Diploma',
      },
    ],

    qualifications: [
      {
        id: 'accounting-diploma',

        title: 'Diploma',

        issuer: 'Academy',
      },
    ],

    getCaseStudy: () => ({
      gallery: [
        { src: 'detail.webp' },
      ],
    }),

    ...overrides,
  }
}

function snapshot(overrides = {}) {

  return {

    projects: [],

    skills: [],

    experiences: [],

    educations: [],

    ...overrides,
  }
}

// ======================================
// INVENTORY TESTS
// ======================================

test('Inventory counts qualifications and case studies without creating duplicate records', () => {

  const result =
    buildInventory(source())

  assert.equal(
    result.records.length,
    4
  )

  assert.equal(
    result.counts.caseStudies,
    1
  )

  assert.equal(
    result.counts.qualificationCards,
    1
  )

  assert.equal(
    result.media.length,
    2
  )
})

test('Offline report never claims database readiness', () => {

  const rows =
    planMigration(
      buildInventory(source())
    )

  assert.ok(
    rows.every(
      row => row.status === 'PENDING_DB_CHECK'
    )
  )
})

test('Empty database produces candidates, not applied writes', () => {

  const rows =
    planMigration(
      buildInventory(source()),

      snapshot()
    )

  assert.ok(
    rows.every(
      row => row.status === 'NEW_CANDIDATE'
    )
  )
})

// ======================================
// DUPLICATE DETECTION
// ======================================

test('Existing records across all publication states require review', () => {

  const rows = planMigration(

    buildInventory(source()),

    snapshot({

      projects: [
        {
          _id: 'p',

          slug: 'test-project',

          publicationStatus: 'archived',
        },
      ],

      skills: [
        {
          _id: 's',

          slug: 'react-js',

          name: 'React.js',

          publicationStatus: 'draft',
        },
      ],

      experiences: [
        {
          _id: 'x',

          company: 'big brains',

          role: 'Intern',

          startDate:
            new Date('2026-12-04'),
        },
      ],

      educations: [
        {
          _id: 'e',

          institution: 'ACADEMY',

          qualification: 'Diploma',

          publicationStatus: 'published',
        },
      ],
    })
  )

  assert.ok(
    rows.every(
      row => row.status === 'EXISTING_REVIEW'
    )
  )
})

test('Multiple possible database matches block automatic insertion', () => {

  const rows = planMigration(

    buildInventory(source()),

    snapshot({

      projects: [
        {
          _id: 'a',

          slug: 'test-project',
        },
        {
          _id: 'b',

          title: 'Test Project',
        },
      ],
    })
  )

  assert.equal(
    rows[0].status,
    'MULTIPLE_DB_MATCHES'
  )

  assert.equal(
    rows[0].matches.length,
    2
  )
})

test('Duplicate static aliases are detected', () => {

  const rows = planMigration(

    buildInventory(source({

      technologies: [
        {
          id: 'react',
          name: 'React',
        },
        {
          id: 'react-js',
          name: 'React.js',
        },
      ],
    })),

    snapshot()
  )

  assert.equal(

    rows.filter(
      row => row.status === 'SOURCE_DUPLICATE'
    ).length,

    2
  )
})

// ======================================
// MISSING CONTENT
// ======================================

test('Missing education institution is flagged rather than inferred', () => {

  const result = buildInventory(

    source({

      education: [
        {
          id: 'cloud-accounting',

          qualification: 'Diploma',
        },
      ],
    })
  )

  const row =
    planMigration(result, snapshot())

      .find(
        row => row.collection === 'educations'
      )

  assert.equal(
    row.status,
    'SOURCE_BLOCKED'
  )
})

test('Unmapped qualification is reported', () => {

  const result = buildInventory(

    source({

      qualifications: [
        { id: 'unknown' },
      ],
    })
  )

  assert.equal(
    result.issues.length,
    1
  )
})

// ======================================
// FINGERPRINT TEST
// ======================================

test('Fingerprints are stable and detect changed content', () => {

  assert.equal(

    fingerprint({ b: 2, a: 1 }),

    fingerprint({ a: 1, b: 2 })
  )

  assert.notEqual(

    fingerprint({ a: 1 }),

    fingerprint({ a: 2 })
  )
})

// ======================================
// MEDIA SAFETY
// ======================================

test('Media audit checks files without downloading or writing', async () => {

  const root = await mkdtemp(

    path.join(
      tmpdir(),
      'portfolio-media-'
    )
  )

  try {

    await writeFile(
      path.join(root, 'cover.webp'),

      'fixture'
    )

    assert.equal(

      await inspectMedia('cover.webp', root),

      'LOCAL_UPLOAD_REQUIRED'
    )

    assert.equal(

      await inspectMedia('missing.webp', root),

      'MISSING_FILE'
    )

    assert.equal(

      await inspectMedia('../outside.webp', root),

      'UNSAFE_LOCAL_PATH'
    )

    assert.equal(

      await inspectMedia(
        'https://example.com/image.webp',
        root
      ),

      'HTTPS_REVIEW'
    )

    assert.equal(

      await inspectMedia(
        'javascript:alert(1)',
        root
      ),

      'UNSAFE_OR_UNSUPPORTED_URL'
    )

  } finally {

    await rm(root, {
      recursive: true,
      force: true,
    })
  }
})

// ======================================
// READ-ONLY DATABASE TESTS
// ======================================

test('Database reader permits only four content collections and closes connection', async () => {

  const calls = []

  let closed = false

  const client = {

    connect:
      async () => {},

    db: name => {

      assert.equal(
        name,
        'portfolio_v2'
      )

      return {

        collection: collection => {

          calls.push(collection)

          return {

            find: (_filter, options) => {

              assert.equal(
                options.projection._id,
                1
              )

              return {

                limit: () => ({

                  toArray:
                    async () => [],
                }),
              }
            },
          }
        },
      }
    },

    close: async () => {

      closed = true
    },
  }

  const result =
    await readDatabaseSnapshot({

      uri: 'mongodb://example.invalid',

      dbName: 'portfolio_v2',

      clientFactory:
        async () => client,
    })

  assert.deepEqual(

    calls,

    [
      'projects',

      'skills',

      'experiences',

      'educations',
    ]
  )

  assert.deepEqual(
    result,

    snapshot()
  )

  assert.equal(
    closed,

    true
  )
})

test('Database reader requires explicit permitted database and URI', async () => {

  const clientFactory =
    async () => assert.fail(
      'Connection should not occur'
    )

  await assert.rejects(

    readDatabaseSnapshot({

      uri: '',

      dbName: 'portfolio_v2',

      clientFactory,
    })
  )

  await assert.rejects(

    readDatabaseSnapshot({

      uri: 'mongodb://example.invalid',

      dbName: 'wrong-db',

      clientFactory,
    })
  )
})