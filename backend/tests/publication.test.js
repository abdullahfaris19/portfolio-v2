import test from 'node:test'
import assert from 'node:assert/strict'

import {
  projects,
} from '../../frontend/src/data/projects.js'

import {
  getCaseStudy,
} from '../../frontend/src/data/caseStudies.js'

import {
  technologies,
} from '../../frontend/src/data/technologies.js'

import {
  buildExperiencePlans,
} from '../scripts/migration/experienceMapper.js'

import {
  buildEducationPlans,
} from '../scripts/migration/educationMapper.js'

import {
  PUBLICATION_ORDER,
  EXPECTED_TOTAL,
  publicationId,
  publicationApproval,
  createPublicationPlan,
  verifyPublishedRelease,
} from '../scripts/migration/publicationPlan.js'

import {
  publishApprovedTargets,
  prepareRollback,
  rollbackApproval,
  rollbackApprovedTargets,
  verifyRolledBackRelease,
} from '../scripts/migration/publicationEngine.js'

// ========================================
// TEST FIXTURES
// ========================================

function fixture() {
  let nextId = 0

  const record = payload => ({
    ...structuredClone(payload),

    _id:
      (++nextId)
        .toString(16)
        .padStart(24, '0'),

    publicationStatus: 'draft',

    createdAt: '2026-12-01T00:00:00.000Z',

    updatedAt: '2026-12-01T00:00:00.000Z',
  })

  const catalogues = {
    projects: projects.map(source =>
      record({
        title: source.title,

        slug: source.slug,

        shortDescription: source.description,

        description:
          source.overview || source.description,

        technologies: source.technologies,

        featured: source.featured,

        caseStudy:
          getCaseStudy(source.slug),

        publishedAt: null,
      })
    ),

    skills: technologies.map(source =>
      record({
        name: source.name,

        slug: source.id,

        category:
          source.category === 'languages'
            ? 'programming'
            : source.category,

        level: 'beginner',

        iconKey: source.icon,

        color:
          /^#[a-f0-9]{6}$/i.test(
            source.color || ''
          )
            ? source.color
            : '#64748B',
      })
    ),

    experiences: [],

    educations:
      buildEducationPlans().map(
        plan => record(plan.payload)
      ),
  }

  catalogues.experiences =
    buildExperiencePlans(
      catalogues.projects
    ).map(
      plan => record(plan.payload)
    )

  return catalogues
}

function publicOf(catalogues) {
  return Object.fromEntries(
    PUBLICATION_ORDER.map(collection => [
      collection,

      catalogues[collection].filter(
        record =>
          record.publicationStatus === 'published'
      ),
    ])
  )
}

function audit(catalogues) {
  return createPublicationPlan(
    catalogues,

    publicOf(catalogues)
  )
}

// ========================================
// MOCK PUBLICATION API
// ========================================

function harness(plan) {
  const live = structuredClone(
    plan.backup
  )

  const events = []
  const writes = []

  let counter = 0

  function find(item) {
    const record = live[item.collection]
      .find(
        entry =>
          publicationId(entry) === item.id
      )

    if (!record) {
      throw new Error(
        'Mock record not found.'
      )
    }

    return record
  }

  const io = {
    read: async item =>
      structuredClone(find(item)),

    change: async (item, action) => {
      const record = find(item)

      record.publicationStatus =
        action === 'publish'
          ? 'published'
          : 'draft'

      record.updatedAt =
        new Date(
          Date.UTC(2026, 11, 20) +
          ++counter * 1000
        ).toISOString()

      if (
        item.collection === 'projects'
      ) {
        record.publishedAt =
          action === 'publish'
            ? record.updatedAt
            : null
      }

      writes.push({
        collection: item.collection,

        id: item.id,

        action,
      })

      return structuredClone(record)
    },

    journal: async event => {
      events.push(
        structuredClone(event)
      )
    },
  }

  return {
    live,
    events,
    writes,
    io,
  }
}

// ========================================
// PRE-PUBLICATION AUDIT TESTS
// ========================================

test('Publication audit identifies exactly 27 migrated drafts', () => {
  const plan = audit(fixture())

  assert.equal(
    plan.targets.length,
    EXPECTED_TOTAL
  )

  assert.equal(
    plan.targets.length,
    27
  )

  assert.deepEqual(
    PUBLICATION_ORDER.map(collection =>
      plan.targets.filter(
        item =>
          item.collection === collection
      ).length
    ),

    [4, 18, 1, 4]
  )
})

test('Unrelated drafts are excluded from publication targets', () => {
  const records = fixture()

  records.skills.push({
    _id: 'f'.repeat(24),

    slug: 'unrelated-skill',

    name: 'Unrelated skill',

    publicationStatus: 'draft',
  })

  const plan = audit(records)

  assert.equal(plan.targets.length, 27)

  assert.ok(
    !plan.targets.some(
      item =>
        item.sourceId === 'unrelated-skill'
    )
  )
})

test('Missing legacy project prevents publication', () => {
  const records = fixture()

  records.projects.pop()

  assert.throws(
    () => audit(records),

    /exactly one/
  )
})

test('Duplicate project identity prevents publication', () => {
  const records = fixture()

  records.projects.push({
    ...records.projects[0],

    _id: 'f'.repeat(24),
  })

  assert.throws(
    () => audit(records),

    /exactly one/
  )
})

test('Incorrect case study content prevents publication', () => {
  const records = fixture()

  records.projects[0].caseStudy.overview =
    'Unexpected content'

  assert.throws(
    () => audit(records),

    /Case study overview mismatch/
  )
})

test('Incorrect technology icon data prevents publication', () => {
  const records = fixture()

  records.skills[0].iconKey =
    'unexpected'

  assert.throws(
    () => audit(records),

    /Skill data mismatch/
  )
})

test('Invalid experience project relationship prevents publication', () => {
  const records = fixture()

  records.experiences[0].relatedProjects = [
    publicationId(
      records.projects[1]
    ),
  ]

  assert.throws(
    () => audit(records),

    /Experience content mismatch/
  )
})

test('Changed education grade prevents publication', () => {
  const records = fixture()

  records.educations.find(
    item =>
      item.qualification === 'G.C.E. Advanced Level'
  ).grade = 'Incorrect grade'

  assert.throws(
    () => audit(records),

    /Education content mismatch/
  )
})

test('Previously published target cannot enter a new draft release', () => {
  const records = fixture()

  records.projects[0].publicationStatus =
    'published'

  assert.throws(
    () => audit(records),

    /not a draft/
  )
})

test('Public API exposing an unpublished record blocks audit', () => {
  const records = fixture()

  const visible = publicOf(records)

  visible.educations.push(
    records.educations[0]
  )

  assert.throws(
    () => createPublicationPlan(
      records,
      visible
    ),

    /Public visibility mismatch/
  )
})

test('Publication approval changes if a draft changes', () => {
  const records = fixture()

  const original = publicationApproval(
    audit(records)
  )

  records.projects[0].description =
    'A revised description'

  assert.notEqual(
    original,

    publicationApproval(
      audit(records)
    )
  )
})

// ========================================
// PUBLICATION AND JOURNAL TESTS
// ========================================

test('Publication changes all 27 records in dependency order', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  const results =
    await publishApprovedTargets(
      plan,
      mock.io
    )

  assert.equal(results.length, 27)

  assert.equal(mock.writes.length, 27)

  assert.deepEqual(
    [...new Set(
      mock.writes.map(
        item => item.collection
      )
    )],

    PUBLICATION_ORDER
  )

  assert.equal(
    mock.events.length,
    54
  )

  assert.ok(
    verifyPublishedRelease(
      plan,
      mock.live,
      publicOf(mock.live)
    )
  )
})

test('A changed record blocks publication before mutation', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  mock.live.projects[0].description =
    'Unapproved edit'

  await assert.rejects(
    () => publishApprovedTargets(
      plan,
      mock.io
    ),

    /changed after approval/
  )

  assert.equal(mock.writes.length, 0)
})

test('Publication intent is recorded before requesting a change', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  await assert.rejects(
    () => publishApprovedTargets(
      plan,

      {
        ...mock.io,

        change: async () => {
          assert.equal(
            mock.events[0].kind,

            'publish-intent'
          )

          throw new Error('Network interrupted')
        },
      }
    ),

    /Network interrupted/
  )

  assert.equal(
    mock.events.length,
    1
  )
})

test('An unrelated record changed during publication is detected', async () => {
  const records = fixture()

  records.skills.push({
    _id: 'f'.repeat(24),

    name: 'Unrelated record',

    slug: 'unrelated-record',

    publicationStatus: 'draft',
  })

  const plan = audit(records)

  const mock = harness(plan)

  await publishApprovedTargets(
    plan,
    mock.io
  )

  mock.live.skills.at(-1).name =
    'Changed unrelated record'

  assert.throws(
    () => verifyPublishedRelease(
      plan,
      mock.live,
      publicOf(mock.live)
    ),

    /Unrelated content changed/
  )
})

// ========================================
// ROLLBACK TESTS
// ========================================

test('Complete rollback restores all 27 drafts in reverse dependency order', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  await publishApprovedTargets(
    plan,
    mock.io
  )

  const rows = prepareRollback(
    plan,
    mock.events,
    mock.live
  )

  assert.equal(
    rows.filter(
      row =>
        row.action === 'RETURN_TO_DRAFT'
    ).length,

    27
  )

  const results =
    await rollbackApprovedTargets(
      rows,
      mock.io
    )

  assert.equal(results.length, 27)

  assert.deepEqual(
    [...new Set(
      mock.writes
        .filter(
          item => item.action === 'draft'
        )
        .map(
          item => item.collection
        )
    )],

    [...PUBLICATION_ORDER].reverse()
  )

  assert.ok(
    verifyRolledBackRelease(
      plan,
      mock.live,
      publicOf(mock.live)
    )
  )
})

test('Interrupted publication rolls back only confirmed changes', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  let calls = 0

  await assert.rejects(
    () => publishApprovedTargets(
      plan,

      {
        ...mock.io,

        change: async (item, action) => {
          calls++

          if (calls === 2) {
            throw new Error(
              'Connection interrupted'
            )
          }

          return mock.io.change(
            item,
            action
          )
        },
      }
    ),

    /Connection interrupted/
  )

  const rows = prepareRollback(
    plan,
    mock.events,
    mock.live
  )

  assert.equal(
    rows.filter(
      row =>
        row.action === 'RETURN_TO_DRAFT'
    ).length,

    1
  )

  await rollbackApprovedTargets(
    rows,
    mock.io
  )

  assert.ok(
    verifyRolledBackRelease(
      plan,
      mock.live,
      publicOf(mock.live)
    )
  )
})

test('An unconfirmed successful network mutation requires review', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  await assert.rejects(
    () => publishApprovedTargets(
      plan,

      {
        ...mock.io,

        change: async (item, action) => {
          await mock.io.change(
            item,
            action
          )

          throw new Error(
            'Response lost after mutation'
          )
        },
      }
    ),

    /Response lost/
  )

  const rows = prepareRollback(
    plan,
    mock.events,
    mock.live
  )

  assert.ok(
    rows.some(
      row =>
        row.action === 'REVIEW_UNCONFIRMED'
    )
  )

  await assert.rejects(
    () => rollbackApprovedTargets(
      rows,
      mock.io
    ),

    /manual review/
  )
})

test('Rollback blocks records edited after publication', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  await publishApprovedTargets(
    plan,
    mock.io
  )

  mock.live.projects[0].description =
    'New admin edit'

  const rows = prepareRollback(
    plan,
    mock.events,
    mock.live
  )

  assert.ok(
    rows.some(
      row =>
        row.action === 'REVIEW_CHANGED'
    )
  )
})

test('Rollback does not claim ownership of manually published records', () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  mock.live.projects[0].publicationStatus =
    'published'

  const rows = prepareRollback(
    plan,
    [],
    mock.live
  )

  assert.ok(
    rows.some(
      row =>
        row.action === 'REVIEW_NOT_OWNED'
    )
  )
})

test('Rollback rejects journal entries for unknown records', () => {
  const plan = audit(fixture())

  assert.throws(
    () => prepareRollback(
      plan,

      [
        {
          kind: 'publish-intent',

          key: 'projects:unknown',
        },
      ],

      plan.backup
    ),

    /unknown release record/
  )
})

test('Rollback approval changes when a record state changes', async () => {
  const plan = audit(fixture())

  const mock = harness(plan)

  await publishApprovedTargets(
    plan,
    mock.io
  )

  const first = rollbackApproval(
    plan,

    mock.events,

    prepareRollback(
      plan,
      mock.events,
      mock.live
    )
  )

  mock.live.projects[0].description =
    'Changed content'

  const second = rollbackApproval(
    plan,

    mock.events,

    prepareRollback(
      plan,
      mock.events,
      mock.live
    )
  )

  assert.notEqual(first, second)
})