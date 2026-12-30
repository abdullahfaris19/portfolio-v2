import test from 'node:test'

import assert from 'node:assert/strict'

import Experience from '../models/Experience.js'

import {

  experiences,

} from '../../frontend/src/data/experience.js'

import {

  day,

  buildExperiencePlans,

  resolveRelatedProject,

  matchesExperience,

  classifyExperiences,

} from '../scripts/migration/experienceMapper.js'

import {

  loadExperiences,

  experienceApproval,

  createMissingExperiences,

  verifyMigratedExperiences,

} from '../scripts/migration/experienceMigration.js'

const PROJECT_ID = 'a'.repeat(24)

const EXPERIENCE_ID = 'b'.repeat(24)

const project = {

  _id: PROJECT_ID,

  slug: 'inventory-warehouse-management',

  publicationStatus: 'draft',

}

const plans = buildExperiencePlans([
  project,
])

const plan = plans[0]

function draft() {

  return {

    ...plan.payload,

    _id: EXPERIENCE_ID,

    publicationStatus: 'draft',

  }
}

// ========================================
// DATA MAPPING TESTS
// ========================================

test(
  'Existing internship maps into one experience plan',
  () => {

    assert.equal(plans.length, 1)

    assert.equal(
      plan.sourceId,
      'big-brains-internship'
    )

    assert.equal(
      plan.payload.company,
      'Big Brains'
    )

  }
)

test(
  'Current employment dates are preserved',
  () => {

    assert.equal(

      day(plan.payload.startDate),

      '2026-12-04'

    )

    assert.equal(
      plan.payload.endDate,
      null
    )

    assert.equal(
      plan.payload.isCurrent,
      true
    )

  }
)

test(
  'Mapped experience passes Mongoose validation',
  async () => {

    const record = new Experience({

      ...plan.payload,

      publicationStatus: 'draft',

    })

    await record.validate()

    assert.equal(
      record.publicationStatus,
      'draft'
    )

    assert.equal(
      record.relatedProjects.length,
      1
    )

  }
)

test(
  'Responsibilities retain original titles and descriptions',
  () => {

    assert.deepEqual(

      plan.payload.responsibilities,

      experiences[0].responsibilities.map(

        item =>

          `${item.title} — ${item.description}`

      )

    )

  }
)

test(
  'Only completed milestones become achievements',
  () => {

    assert.equal(
      plan.payload.achievements.length,
      3
    )

    assert.deepEqual(

      plan.payload.achievements,

      experiences[0].milestones

        .filter(
          item => item.status === 'Completed'
        )

        .map(

          item =>

            `${item.title} — ${item.description}`

        )

    )

  }
)

test(
  'Planned technologies are not presented as used',
  () => {

    assert.equal(
      plan.payload.technologies.length,
      6
    )

    for (
      const name of
      experiences[0].plannedTechnologies
    ) {

      assert.equal(

        plan.payload.technologies.includes(name),

        false

      )

    }

  }
)

test(
  'Offline planning does not invent database IDs',
  () => {

    const [offline] =
      buildExperiencePlans()

    assert.equal(
      offline.related,
      null
    )

    assert.deepEqual(

      offline.payload.relatedProjects,

      []

    )

  }
)

// ========================================
// RELATIONSHIP TESTS
// ========================================

test(
  'Related project uses the actual MongoDB ID',
  () => {

    assert.deepEqual(

      plan.payload.relatedProjects,

      [PROJECT_ID]

    )

  }
)

test(
  'Missing and archived related projects are rejected',
  () => {

    assert.throws(

      () => resolveRelatedProject(

        project.slug,

        []

      )

    )

    assert.throws(

      () => resolveRelatedProject(

        project.slug,

        [{

          ...project,

          publicationStatus: 'archived',

        }]

      )

    )

  }
)

test(
  'Date strings and populated project references compare correctly',
  () => {

    assert.equal(

      matchesExperience(

        plan.payload,

        {

          ...draft(),

          startDate:
            '2026-12-04T00:00:00.000Z',

          relatedProjects: [project],

        }

      ),

      true

    )

  }
)

// ========================================
// DUPLICATE PREVENTION TESTS
// ========================================

test(
  'Empty experience catalogue creates a draft candidate',
  () => {

    assert.equal(

      classifyExperiences(plans, [])[0].action,

      'CREATE_DRAFT'

    )

  }
)

test(
  'Exact matching drafts are not duplicated',
  () => {

    assert.equal(

      classifyExperiences(

        plans,

        [draft()]

      )[0].action,

      'MATCHING_DRAFT'

    )

  }
)

test(
  'Different employment dates require manual review',
  () => {

    assert.equal(

      classifyExperiences(

        plans,

        [{

          ...draft(),

          startDate: '2025-12-04',

        }]

      )[0].action,

      'EXISTING_REVIEW'

    )

  }
)

test(
  'Published and archived experiences are preserved',
  () => {

    for (
      const status of
      ['published', 'archived']
    ) {

      assert.equal(

        classifyExperiences(

          plans,

          [{

            ...draft(),

            publicationStatus: status,

          }]

        )[0].action,

        'EXISTING_REVIEW'

      )

    }

  }
)

// ========================================
// MIGRATION SAFETY TESTS
// ========================================

test(
  'Approval changes when the database snapshot changes',
  () => {

    assert.notEqual(

      experienceApproval(
        plans,
        []
      ),

      experienceApproval(
        plans,
        [draft()]
      )

    )

  }
)

test(
  'Creation checks the relationship before creating a draft',
  async () => {

    const rows =

      classifyExperiences(plans, [])

    let checked = false

    const results =
      await createMissingExperiences(

        rows,

        {

          list: async () => [],

          checkRelationship: async () => {

            checked = true

          },

          create: async payload => {

            assert.equal(
              checked,
              true
            )

            return {

              ...draft(),

              ...payload,

            }

          },

        }

      )

    assert.equal(

      results[0].result,

      'DRAFT_CREATED'

    )

  }
)

test(
  'Existing matching drafts are skipped',
  async () => {

    const rows = classifyExperiences(

      plans,

      [draft()]

    )

    const results =
      await createMissingExperiences(

        rows,

        {

          list: async () => [draft()],

          checkRelationship: async () => {},

          create: async () => {

            assert.fail(
              'Existing experience must not be recreated.'
            )

          },

        }

      )

    assert.equal(

      results[0].result,

      'MATCHING_DRAFT'

    )

  }
)

test(
  'A duplicate appearing after approval blocks creation',
  async () => {

    const rows =

      classifyExperiences(plans, [])

    await assert.rejects(

      createMissingExperiences(

        rows,

        {

          list: async () => [draft()],

          checkRelationship: async () => {},

          create: async () => {

            assert.fail(
              'Duplicate must prevent creation.'
            )

          },

        }

      ),

      /changed after approval/

    )

  }
)

test(
  'Incomplete catalogue pagination is rejected',
  async () => {

    await assert.rejects(

      loadExperiences(
        async () => ({

          status: 200,

          body: {

            success: true,

            data: {

              items: [],

              pagination: {

                page: 1,

                limit: 50,

                total: 1,

                totalPages: 1,

              },

            },

          },

        })
      ),

      /Incomplete/

    )

  }
)

test(
  'Experience drafts must remain hidden from the public API',
  () => {

    const results = [{

      sourceId: plan.sourceId,

      id: EXPERIENCE_ID,

      result: 'DRAFT_CREATED',

    }]

    assert.equal(

      verifyMigratedExperiences(

        plans,

        results,

        [draft()],

        []

      ),

      true

    )

    assert.throws(

      () => verifyMigratedExperiences(

        plans,

        results,

        [draft()],

        [draft()]

      ),

      /verification failed/

    )

  }
)