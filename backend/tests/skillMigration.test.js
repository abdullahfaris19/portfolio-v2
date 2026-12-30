import test from 'node:test'

import assert from 'node:assert/strict'

import Skill from '../models/Skill.js'

import {

  technologies,

} from '../../frontend/src/data/technologies.js'

import {

  adaptPublicSkill,

} from '../../frontend/src/utils/publicContentAdapters.js'

import {

  adaptTechnologyCards,

} from '../../frontend/src/utils/technologyAdapter.js'

import {

  resolveTechnologyColor,

  THEME_TEXT_FALLBACK,

} from '../../frontend/src/config/technologyPresentation.js'

import {

  buildSkillPlans,

  classifySkills,

  matchesSkill,

  skillIdentity,

} from '../scripts/migration/skillMapper.js'

import {

  loadSkillCatalogue,

  skillApprovalFingerprint,

  createMissingSkillDrafts,

  verifyMigratedSkills,

} from '../scripts/migration/skillMigration.js'

// Test-only configuration.
// Does not determine the portfolio's actual levels.

const levels = Object.fromEntries(

  technologies.map(
    technology => [
      technology.id,
      'beginner',
    ]
  )

)

const plans = buildSkillPlans(levels)

const ID = 'a'.repeat(24)

function draft(
  plan = plans[0]
) {

  return {

    ...plan.payload,

    _id: ID,

    publicationStatus: 'draft',

  }

}

// ========================================
// MAPPING AND VALIDATION
// ========================================

test(
  'All 18 technologies map successfully',
  () => {

    assert.equal(
      plans.length,
      18
    )

    assert.equal(

      new Set(
        plans.map(plan => plan.slug)
      ).size,

      18

    )

  }
)

test(
  'All migrated skills pass Mongoose validation',
  async () => {

    for (const plan of plans) {

      const record = new Skill({

        ...plan.payload,

        publicationStatus: 'draft',

      })

      await record.validate()

      assert.equal(

        record.publicationStatus,

        'draft'

      )

    }

  }
)

test(
  'Skill categories and display order are preserved',
  () => {

    for (
      let index = 0;
      index < plans.length;
      index++
    ) {

      const source = technologies[index]

      const payload = plans[index].payload

      assert.equal(

        payload.category,

        source.category === 'languages'

          ? 'programming'

          : source.category

      )

      assert.equal(

        payload.displayOrder,

        index + 1

      )

    }

  }
)

test(
  'All original names icons and colors survive public adapter conversion',
  async () => {

    const skills = []

    for (const plan of plans) {

      const record = new Skill({

        ...plan.payload,

        publicationStatus: 'published',

      })

      await record.validate()

      skills.push(

        adaptPublicSkill(

          JSON.parse(
            JSON.stringify(record)
          )

        )

      )

    }

    const cards = adaptTechnologyCards({

      groups: [

        {

          skills,

        },

      ],

    })

    assert.deepEqual(

      cards.map(card => ({

        name: card.name,

        icon: card.icon,

        color: card.color,

      })),

      technologies.map(item => ({

        name: item.name,

        icon: item.icon,

        color: item.color,

      }))

    )

  }
)

test(
  'Theme-dependent colors are restored without preventing custom colors',
  () => {

    const legacy = technologies.find(

      item => item.id === 'github'

    )

    assert.equal(

      resolveTechnologyColor(

        {

          slug: 'github',

          iconKey: 'github',

          color: THEME_TEXT_FALLBACK,

        },

        legacy

      ),

      'var(--color-text)'

    )

    assert.equal(

      resolveTechnologyColor(

        {

          slug: 'github',

          iconKey: 'github',

          color: '#FF0000',

        },

        legacy

      ),

      '#FF0000'

    )

  }
)

test(
  'All levels must be explicitly configured',
  () => {

    assert.throws(

      () => buildSkillPlans({}),

      /valid skill level/

    )

    assert.throws(

      () => buildSkillPlans({

        ...levels,

        react: 'unknown',

      }),

      /valid skill level/

    )

  }
)

test(
  'Unknown proficiency configuration keys are rejected',
  () => {

    assert.throws(

      () => buildSkillPlans({

        ...levels,

        unknownTechnology: 'beginner',

      }),

      /Unknown/

    )

  }
)

// ========================================
// DUPLICATE DETECTION
// ========================================

test(
  'Technology aliases are recognized',
  () => {

    assert.equal(

      skillIdentity('React.js'),

      skillIdentity('React')

    )

    assert.equal(

      skillIdentity('NodeJS'),

      skillIdentity('Node.js')

    )

    assert.equal(

      skillIdentity('HTML'),

      skillIdentity('HTML5')

    )

    assert.notEqual(

      skillIdentity('C#'),

      skillIdentity('C++')

    )

  }
)

test(
  'Existing alias matches require review',
  () => {

    const rows = classifySkills(

      plans,

      [{

        slug: 'react-js',

        name: 'React.js',

        publicationStatus: 'published',

      }]

    )

    assert.equal(

      rows.find(
        row => row.plan.slug === 'react'
      ).action,

      'EXISTING_REVIEW'

    )

  }
)

test(
  'Matching drafts are classified without recreation',
  () => {

    const rows = classifySkills(

      plans,

      plans.map(plan => draft(plan))

    )

    assert.ok(

      rows.every(
        row => row.action === 'MATCHING_DRAFT'
      )

    )

  }
)

test(
  'Modified or archived skills require manual review',
  () => {

    const record = {

      ...draft(),

      level: 'advanced',

    }

    assert.equal(

      matchesSkill(
        plans[0].payload,
        record
      ),

      false

    )

    const [row] = classifySkills(

      [plans[0]],

      [{

        ...draft(),

        publicationStatus: 'archived',

      }]

    )

    assert.equal(
      row.action,
      'EXISTING_REVIEW'
    )

  }
)

// ========================================
// MIGRATION SAFETY
// ========================================

test(
  'Approval changes when a proficiency level changes',
  () => {

    const updated = buildSkillPlans({

      ...levels,

      react: 'intermediate',

    })

    assert.notEqual(

      skillApprovalFingerprint(
        plans,
        []
      ),

      skillApprovalFingerprint(
        updated,
        []
      )

    )

  }
)

test(
  'Incomplete catalogue responses are rejected',
  async () => {

    await assert.rejects(

      loadSkillCatalogue(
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
  'Migration creates only approved missing skills',
  async () => {

    const rows = classifySkills(

      [plans[0]],

      []

    )

    let created = 0

    const results =
      await createMissingSkillDrafts(

        rows,

        {

          list: async () => [],

          create: async payload => {

            created += 1

            return {

              ...draft(),

              ...payload,

            }

          },

        }

      )

    assert.equal(created, 1)

    assert.equal(

      results[0].result,

      'DRAFT_CREATED'

    )

  }
)

test(
  'Migration skips existing matching drafts',
  async () => {

    const rows = classifySkills(

      [plans[0]],

      [draft()]

    )

    const results =
      await createMissingSkillDrafts(

        rows,

        {

          list: async () => [draft()],

          create: async () => {

            assert.fail(
              'Existing skills must not be recreated.'
            )

          },

        }

      )

    assert.equal(

      results[0].result,

      'SKIPPED_MATCHING_DRAFT'

    )

  }
)

test(
  'A duplicate appearing after approval prevents creation',
  async () => {

    const rows = classifySkills(

      [plans[0]],

      []

    )

    await assert.rejects(

      createMissingSkillDrafts(

        rows,

        {

          list: async () => [draft()],

          create: async () => {

            assert.fail(
              'Creation must not proceed.'
            )

          },

        }

      ),

      /changed after approval/

    )

  }
)

test(
  'Public visibility of a newly created draft fails verification',
  () => {

    const results = [{

      slug: plans[0].slug,

      id: ID,

      result: 'DRAFT_CREATED',

    }]

    assert.equal(

      verifyMigratedSkills(

        plans,

        results,

        [draft()],

        []

      ),

      true

    )

    assert.throws(

      () => verifyMigratedSkills(

        plans,

        results,

        [draft()],

        [draft()]

      ),

      /verification failed/

    )

  }
)