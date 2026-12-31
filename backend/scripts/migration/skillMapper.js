import {
  technologies,
} from '../../../frontend/src/data/technologies.js'

import {
  THEME_TEXT_FALLBACK,
} from '../../../frontend/src/config/technologyPresentation.js'

import {
  createSkillSchema,
} from '../../validators/skillValidator.js'

import {
  fingerprint,
} from './inventory.js'

// ========================================
// ALLOWED PROFICIENCY LEVELS
// ========================================

export const LEVELS = [

  'beginner',

  'intermediate',

  'advanced',

  'expert',

]

// ========================================
// TECHNOLOGY IDENTITY NORMALIZATION
// ========================================

function token(value) {

  return typeof value === 'string'

    ? value
        .normalize('NFKC')
        .trim()
        .toLowerCase()
        .replace(/#/g, 'sharp')
        .replace(/\+/g, 'plus')
        .replace(/[\s._-]+/g, '')

    : ''
}

const aliases = new Map()

for (const technology of technologies) {

  for (const value of [

    technology.id,

    technology.name,

  ]) {

    aliases.set(
      token(value),
      technology.id
    )

  }
}

for (const [alias, key] of Object.entries({

  reactjs: 'react',

  js: 'javascript',

  html5: 'html',

  css3: 'css',

  nodejs: 'node',

  expressjs: 'express',

  threejs: 'three',

  tailwindcss: 'tailwind',

  visualstudiocode: 'vscode',

})) {

  aliases.set(alias, key)

}

export function skillIdentity(value) {

  const key = token(value)

  return aliases.get(key) || key

}

// ========================================
// MAP STATIC TECHNOLOGIES
// ========================================

export function buildSkillPlans(
  levels,
  source = technologies
) {

  if (
    !levels ||
    typeof levels !== 'object' ||
    Array.isArray(levels)
  ) {
    throw new Error(
      'Invalid skill level configuration.'
    )
  }

  if (
    Object.keys(levels).some(
      key => !source.some(
        item => item.id === key
      )
    )
  ) {
    throw new Error(
      'Unknown skill level configuration key.'
    )
  }

  const seen = new Set()

  return source.map(
    (technology, index) => {

      if (
        !Object.hasOwn(levels, technology.id) ||
        !LEVELS.includes(levels[technology.id])
      ) {

        throw new Error(

          'Choose a valid skill level: ' +
          technology.id

        )
      }

      const keys = new Set([

        skillIdentity(technology.id),

        skillIdentity(technology.name),

      ])

      if (
        [...keys].some(
          key => !key || seen.has(key)
        )
      ) {
        throw new Error(
          'Duplicate static skill.'
        )
      }

      for (const key of keys) {

        seen.add(key)

      }

      const payload = createSkillSchema.parse({

        slug: technology.id,

        name: technology.name,

        category:
          technology.category === 'languages'

            ? 'programming'

            : technology.category,

        level: levels[technology.id],

        iconKey: technology.icon,

        iconUrl: '',

        color:
          technology.color === 'var(--color-text)'

            ? THEME_TEXT_FALLBACK

            : technology.color,

        description: '',

        featured: false,

        displayOrder: index + 1,

      })

      return {

        slug: payload.slug,

        payload,

        fingerprint: fingerprint(payload),

      }

    }
  )
}

// ========================================
// COMPARE MIGRATED RECORDS
// ========================================

export function matchesSkill(
  payload,
  record
) {

  return Boolean(

    record &&

    Object.entries(payload).every(
      ([key, value]) =>
        record[key] === value
    )

  )
}

// ========================================
// DUPLICATE DETECTION
// ========================================

export function classifySkills(
  plans,
  records
) {

  return plans.map(plan => {

    const keys = [

      skillIdentity(plan.slug),

      skillIdentity(plan.payload.name),

    ]

    const matches = records.filter(record =>

      [

        skillIdentity(record.slug),

        skillIdentity(record.name),

      ].some(
        key => key && keys.includes(key)
      )

    )

    const record =
      matches.length === 1
        ? matches[0]
        : null

    const action =
      matches.length === 0

        ? 'CREATE_DRAFT'

        : record?.slug === plan.slug &&
          record.publicationStatus === 'draft' &&
          matchesSkill(plan.payload, record)

          ? 'MATCHING_DRAFT'

          : 'EXISTING_REVIEW'

    return {

      plan,

      record,

      matches: matches.length,

      action,

    }

  })
}