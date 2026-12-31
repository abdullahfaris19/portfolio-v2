import test from 'node:test'
import assert from 'node:assert/strict'

import {
  education,
  qualifications,
} from '../../frontend/src/data/education.js'

import {
  buildEducationPlans,
  classifyEducations,
  matchesEducation,
} from '../scripts/migration/educationMapper.js'

import {
  loadEducations,
  educationApproval,
  createMissingEducations,
  verifyEducationDrafts,
} from '../scripts/migration/educationMigration.js'

const plans = buildEducationPlans()

function makeRecord(
  plan,
  index = 1,
  overrides = {}
) {
  return {
    ...plan.payload,

    _id: index.toString(16).padStart(24, '0'),

    publicationStatus: 'draft',

    ...overrides,
  }
}

function catalogueResponse(
  items,
  total = items.length,
  page = 1
) {
  return {
    status: 200,

    body: {
      success: true,

      data: {
        items,

        pagination: {
          page,
          limit: 50,
          total,
          totalPages: Math.ceil(total / 50),
        },
      },
    },
  }
}

test('Four education records produce three linked qualifications', () => {
  assert.equal(plans.length, 4)

  assert.equal(
    plans.filter(plan => plan.credentialId).length,
    3
  )
})

test('English diploma uses its existing ACN Campus issuer', () => {
  const plan = plans.find(
    item => item.sourceId === 'english-diploma'
  )

  assert.equal(
    plan.payload.institution,
    'ACN Campus'
  )
})

test('Missing academic start years are not invented', () => {
  for (const plan of plans) {
    assert.equal(
      plan.payload.startYear,
      undefined
    )
  }
})

test('Academic completion years and statuses are preserved', () => {
  assert.deepEqual(
    plans.map(plan => plan.payload.endYear),
    [2027, 2025, 2021, 2022]
  )

  assert.deepEqual(
    plans.map(plan => plan.payload.status),

    [
      'in-progress',
      'completed',
      'completed',
      'completed',
    ]
  )
})

test('Advanced Level grade and achievements are preserved', () => {
  const plan = plans.find(
    item => item.sourceId === 'advanced-level'
  )

  assert.equal(
    plan.payload.grade,
    '3 A Passes'
  )

  assert.ok(
    plan.payload.achievements.includes('3 A Passes')
  )
})

test('Unknown education source is rejected', () => {
  const source = structuredClone(education)

  source[0].id = 'unknown-education'

  assert.throws(
    () => buildEducationPlans(source),
    /Unrecognized/
  )
})

test('An unexpected education period is rejected', () => {
  const source = structuredClone(education)

  source[0].period = 'Expected graduation: 2028'

  assert.throws(
    () => buildEducationPlans(source),
    /period or status changed/
  )
})

test('Missing qualification cards are rejected', () => {
  assert.throws(
    () => buildEducationPlans(
      education,
      qualifications.slice(0, 2)
    ),

    /three unique/
  )
})

test('Exactly matching drafts are recognized', () => {
  const records = plans.map(
    (plan, index) => makeRecord(plan, index + 1)
  )

  const rows = classifyEducations(plans, records)

  assert.ok(
    rows.every(
      row => row.action === 'MATCHING_DRAFT'
    )
  )
})

test('An existing record with different fields requires review', () => {
  const record = makeRecord(
    plans[0],

    1,

    {
      institution: 'Different institution',
    }
  )

  assert.equal(
    classifyEducations([plans[0]], [record])[0].action,
    'EXISTING_REVIEW'
  )
})

test('Published and archived records require manual review', () => {
  for (const status of ['published', 'archived']) {
    const record = makeRecord(
      plans[0],
      1,
      { publicationStatus: status }
    )

    assert.equal(
      classifyEducations([plans[0]], [record])[0].action,
      'EXISTING_REVIEW'
    )
  }
})

test('An existing qualification-card title is detected as a possible duplicate', () => {
  const plan = plans.find(
    item => item.sourceId === 'cloud-accounting'
  )

  const record = makeRecord(
    plan,

    1,

    {
      qualification: 'Cloud Based Accounting',
    }
  )

  assert.equal(
    classifyEducations([plan], [record])[0].action,

    'EXISTING_REVIEW'
  )
})

test('Multiple matching identities require review', () => {
  const records = [
    makeRecord(plans[0], 1),
    makeRecord(plans[0], 2),
  ]

  assert.equal(
    classifyEducations([plans[0]], records)[0].action,
    'EXISTING_REVIEW'
  )
})

test('Approval is order-independent and changes when records change', () => {
  const records = [
    makeRecord(plans[0], 1),
    makeRecord(plans[1], 2),
  ]

  const original = educationApproval(
    plans,
    records
  )

  assert.equal(
    original,

    educationApproval(
      plans,
      [...records].reverse()
    )
  )

  const changed = structuredClone(records)

  changed[0].description = 'Modified description'

  assert.notEqual(
    original,

    educationApproval(plans, changed)
  )
})

test('Empty education catalogue is valid', async () => {
  const records = await loadEducations(
    async () => catalogueResponse([])
  )

  assert.deepEqual(records, [])
})

test('Education catalogue loads every page', async () => {
  const records = Array.from(
    { length: 51 },

    (_, index) =>
      makeRecord(plans[0], index + 1)
  )

  let requests = 0

  const loaded = await loadEducations(
    async pathname => {
      requests++

      const page = Number(
        new URL(
          pathname,
          'http://localhost'
        ).searchParams.get('page')
      )

      const start = (page - 1) * 50

      return catalogueResponse(
        records.slice(start, start + 50),
        51,
        page
      )
    }
  )

  assert.equal(requests, 2)
  assert.equal(loaded.length, 51)
})

test('Incomplete catalogue pages are rejected', async () => {
  await assert.rejects(
    () => loadEducations(
      async () =>
        catalogueResponse(
          [makeRecord(plans[0])],
          2
        )
    ),

    /Incomplete/
  )
})

test('Duplicate catalogue IDs are rejected', async () => {
  const record = makeRecord(plans[0])

  await assert.rejects(
    () => loadEducations(
      async () =>
        catalogueResponse([record, record])
    ),

    /Duplicate/
  )
})

test('Existing review records prevent migration writes', async () => {
  const rows = classifyEducations(
    [plans[0]],

    [
      makeRecord(
        plans[0],
        1,
        { publicationStatus: 'published' }
      ),
    ]
  )

  let writes = 0

  await assert.rejects(
    () => createMissingEducations(
      rows,

      {
        list: async () => [],

        create: async () => {
          writes++
        },
      }
    ),

    /manual review/
  )

  assert.equal(writes, 0)
})

test('Repeated migration skips matching drafts', async () => {
  const record = makeRecord(plans[0])

  const rows = classifyEducations(
    [plans[0]],
    [record]
  )

  let writes = 0

  const results = await createMissingEducations(
    rows,

    {
      list: async () => [record],

      create: async () => {
        writes++
      },
    }
  )

  assert.equal(writes, 0)

  assert.equal(
    results[0].result,
    'MATCHING_DRAFT'
  )
})

test('A duplicate appearing after approval prevents creation', async () => {
  const rows = classifyEducations(
    [plans[0]],
    []
  )

  let writes = 0

  await assert.rejects(
    () => createMissingEducations(
      rows,

      {
        list: async () => [
          makeRecord(plans[0]),
        ],

        create: async () => {
          writes++
        },
      }
    ),

    /changed after approval/
  )

  assert.equal(writes, 0)
})

test('Created education draft is verified and protected from public access', async () => {
  const plan = plans[0]

  const record = makeRecord(plan)

  const results = await createMissingEducations(
    classifyEducations([plan], []),

    {
      list: async () => [],

      create: async () => record,
    }
  )

  assert.equal(
    results[0].result,
    'DRAFT_CREATED'
  )

  assert.ok(
    matchesEducation(plan.payload, record)
  )

  assert.equal(
    verifyEducationDrafts(
      [plan],
      results,
      [record],
      []
    ),

    true
  )

  assert.throws(
    () => verifyEducationDrafts(
      [plan],
      results,
      [record],
      [record]
    ),

    /draft protection/
  )
})

test('Migration rejects a creation response that is not a draft', async () => {
  const plan = plans[0]

  await assert.rejects(
    () => createMissingEducations(
      classifyEducations([plan], []),

      {
        list: async () => [],

        create: async () => makeRecord(
          plan,
          1,
          { publicationStatus: 'published' }
        ),
      }
    ),

    /verification failed/
  )
})