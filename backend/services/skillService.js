import { Skill } from '../models/index.js'

import {
  CONTENT_STATUS,
  SKILL_CATEGORIES,
} from '../constants/modelConstants.js'

import {
  createContentService,
} from './contentService.js'

// ========================================
// PUBLIC FIELD ALLOWLIST
// ========================================

const publicFields = [
  'name',
  'slug',
  'category',
  'level',
  'description',
  'iconKey',
  'iconUrl',
  'color',
  'featured',
  'displayOrder',
].join(' ')

// ========================================
// WRITABLE FIELD ALLOWLIST
// ========================================

const writableFields = [
  'name',
  'slug',
  'category',
  'level',
  'description',
  'iconKey',
  'iconUrl',
  'color',
  'featured',
  'displayOrder',
]

// ========================================
// SKILL SERVICE FACTORY
// ========================================

export function createSkillService(
  Model = Skill
) {
  const contentService = createContentService({
    Model,

    resourceName: 'Skill',

    publicFields,

    writableFields,

    searchFields: [
      'name',
      'description',
    ],

    filterFields: [
      'category',
      'level',
      'featured',
    ],

    defaultSort: {
      displayOrder: 1,
      name: 1,
      _id: 1,
    },
  })

  // ======================================
  // GROUPED PUBLIC SKILLS
  // ======================================

  async function getGroupedSkills(query = {}) {
    const filters = {
      publicationStatus:
        CONTENT_STATUS.PUBLISHED,
    }

    if (typeof query.featured === 'boolean') {
      filters.featured = query.featured
    }

    if (query.level) {
      filters.level = query.level
    }

    const skills = await Model
      .find(filters)
      .select(publicFields)
      .sort({
        displayOrder: 1,
        name: 1,
        _id: 1,
      })
      .limit(500)
      .exec()

    const groups = SKILL_CATEGORIES
      .map((category) => {
        const categorySkills = skills.filter(
          (skill) => skill.category === category
        )

        return {
          category,

          count: categorySkills.length,

          skills: categorySkills,
        }
      })
      .filter((group) => group.count > 0)

    return {
      total: skills.length,

      groups,

      limit: 500,
    }
  }

  return {
    ...contentService,
    getGroupedSkills,
  }
}

export const skillService =
  createSkillService()