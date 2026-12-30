import test from 'node:test'

import assert from 'node:assert/strict'

import Project from '../models/Project.js'

import {
  projects,
} from '../../frontend/src/data/projects.js'

import {
  getCaseStudy,
} from '../../frontend/src/data/caseStudies.js'

import {
  adaptPublicProject,
} from '../../frontend/src/utils/publicContentAdapters.js'

import {
  adaptDynamicCaseStudy,
} from '../../frontend/src/utils/caseStudyAdapter.js'

import {

  buildProjectPlans,

  mapProject,

  matchesPayload,

  classifyProjects,

} from '../scripts/migration/projectMapper.js'

const plans = buildProjectPlans()

test(
  'All four legacy projects map successfully',
  () => {

    assert.equal(plans.length, 4)

    assert.equal(
      new Set(plans.map(p => p.slug)).size,
      4
    )

  }
)

test(
  'Mapped payloads pass Mongoose validation',
  async () => {

    for (const plan of plans) {

      const document = new Project({
        ...plan.payload,
        publicationStatus: 'draft',
      })

      await document.validate()

      assert.equal(
        document.publicationStatus,
        'draft'
      )

      assert.equal(
        document.publishedAt,
        null
      )

    }

  }
)

test(
  'Migration preserves project descriptions and ordering',
  () => {

    for (const plan of plans) {

      const original = projects.find(
        project => project.slug === plan.slug
      )

      assert.equal(

        plan.payload.shortDescription,

        original.description

      )

      assert.equal(

        plan.payload.description,

        original.overview

      )

      assert.equal(

        plan.payload.displayOrder,

        original.featuredOrder

      )

    }

  }
)

test(
  'Migrated case studies survive database and frontend adapter conversion',
  async () => {

    for (const plan of plans) {

      const original = getCaseStudy(
        plan.slug
      )

      // Simulate published data in memory.
      // This test never connects to MongoDB.

      const document = new Project({

        ...plan.payload,

        publicationStatus: 'published',

      })

      await document.validate()

      const record = adaptPublicProject(
        JSON.parse(JSON.stringify(document))
      )

      const result =
        adaptDynamicCaseStudy(record)

      assert.ok(result)

      const study = result.study

      for (const field of [

        'type',

        'role',

        'context',

        'tagline',

        'overview',

        'problem',

        'solution',

        'architectureStatus',

        'stack',

        'learning',

      ]) {

        assert.deepEqual(
          study[field],
          original[field]
        )

      }

      for (const field of [

        'features',

        'architecture',

        'challenges',

      ]) {

        assert.deepEqual(

          study[field].map(
            ({ key, ...item }) => item
          ),

          original[field]

        )

      }

      assert.deepEqual(

        study.timeline.map(item => ({

          ...item,

          phase: String(item.phase)
            .padStart(2, '0'),

        })),

        original.timeline

      )

    }

  }
)

test(
  'Draft payloads do not include publication instructions',
  () => {

    for (const { payload } of plans) {

      assert.equal(
        Object.hasOwn(
          payload,
          'publicationStatus'
        ),
        false
      )

      assert.equal(
        Object.hasOwn(
          payload,
          'publishedAt'
        ),
        false
      )

    }

  }
)

test(
  'Missing case studies are rejected',
  () => {

    assert.throws(
      () => mapProject(projects[0], null)
    )

  }
)

test(
  'Duplicate source projects are rejected',
  () => {

    assert.throws(

      () => buildProjectPlans([
        projects[0],
        projects[0],
      ]),

      /Duplicate/

    )

  }
)

test(
  'Empty database identifies draft candidates',
  () => {

    const rows = classifyProjects(
      plans,
      []
    )

    assert.ok(
      rows.every(
        row => row.action === 'CREATE_DRAFT'
      )
    )

  }
)

test(
  'Exact draft matches are not recreated',
  () => {

    const records = plans.map(plan => ({

      ...plan.payload,

      publicationStatus: 'draft',

    }))

    const rows = classifyProjects(
      plans,
      records
    )

    assert.ok(
      rows.every(
        row => row.action === 'MATCHING_DRAFT'
      )
    )

  }
)

test(
  'Published and archived project matches require review',
  () => {

    for (const status of [
      'published',
      'archived',
    ]) {

      const [row] = classifyProjects(

        [plans[0]],

        [{

          ...plans[0].payload,

          publicationStatus: status,

        }]

      )

      assert.equal(
        row.action,
        'EXISTING_REVIEW'
      )

    }

  }
)

test(
  'Matching title with different slug requires review',
  () => {

    const [row] = classifyProjects(

      [plans[0]],

      [{

        ...plans[0].payload,

        slug: 'different-slug',

        publicationStatus: 'draft',

      }]

    )

    assert.equal(
      row.action,
      'EXISTING_REVIEW'
    )

  }
)

test(
  'Edited draft content is detected',
  () => {

    assert.equal(

      matchesPayload(

        plans[0].payload,

        {

          ...plans[0].payload,

          description: 'Changed description',

        }

      ),

      false

    )

  }
)