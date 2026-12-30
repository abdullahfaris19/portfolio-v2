import {
  technologies,
} from '../data/technologies.js'

import {
  resolveTechnologyColor,
} from '../config/technologyPresentation.js'

// ======================================
// CATEGORY CONFIGURATION
// ======================================

const categoryOrder = [
  'frontend',
  'backend',
  'database',
  'programming',
  'tools',
  'design',
  'other',
]

const categoryLabels = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  programming: 'Languages',
  tools: 'Tools',
  design: 'Design',
  other: 'Other',
}

const levels = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
}

// ======================================
// TECHNOLOGY ICON MAPPING
// ======================================

function token(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/#/g, 'sharp')
    .replace(/[\s._-]+/g, '')
}

const known = new Map()

for (const technology of technologies) {
  for (const value of [
    technology.id,
    technology.icon,
    technology.name,
  ]) {
    known.set(
      token(value),
      technology
    )
  }
}

for (const [alias, key] of Object.entries({
  reactjs: 'react',
  js: 'javascript',
  tailwindcss: 'tailwind',
  threejs: 'three',
  nodejs: 'node',
  expressjs: 'express',
  visualstudiocode: 'vscode',
})) {
  known.set(
    alias,
    known.get(key)
  )
}

// ======================================
// SAFE REMOTE ICON URL
// ======================================

export function safeTechnologyIconUrl(value) {
  if (
    typeof value !== 'string'
    || !value.trim()
  ) {
    return ''
  }

  try {
    const url = new URL(value.trim())

    return url.protocol === 'https:'
      && !url.username
      && !url.password
      ? url.href
      : ''

  } catch {
    return ''
  }
}

// ======================================
// API SKILL TO TECHNOLOGY CARD
// ======================================

export function adaptTechnologyCards(data) {
  if (data == null) return []

  const cards = []

  const seen = new Set()

  for (const group of data.groups) {
    for (const skill of group.skills) {

      const category =
        skill.category || group.category

      const legacy =
        known.get(token(skill.iconKey))
        || known.get(token(skill.icon))
        || known.get(token(skill.slug))
        || known.get(token(skill.name))

      if (
        !skill.id
        || !skill.name
        || seen.has(skill.id)
        || !categoryOrder.includes(category)
      ) {
        continue
      }

      seen.add(skill.id)

      cards.push({
        id: skill.id,

        name: skill.name,

        category,

        icon:
          legacy?.icon || 'code',

        iconUrl:
          safeTechnologyIconUrl(skill.iconUrl),

                color: resolveTechnologyColor(
          skill,
          legacy
        ),
        level:
          Object.hasOwn(levels, skill.level)
            ? levels[skill.level]
            : '',

        featured:
          skill.featured === true,

        displayOrder:
          Number.isInteger(skill.displayOrder)
            ? skill.displayOrder
            : 0,

        source: 'api',
      })
    }
  }

  return cards.sort((a, b) =>
    a.displayOrder - b.displayOrder
    || a.name.localeCompare(b.name)
  )
}

// ======================================
// DYNAMIC CATEGORIES
// ======================================

export function getTechnologyCategories(cards) {
  const categories = [
    {
      id: 'all',
      label: 'All',
    },
  ]

  if (cards.some((card) => card.featured)) {
    categories.push({
      id: 'featured',
      label: 'Featured',
    })
  }

  for (const id of categoryOrder) {
    if (
      cards.some(
        (card) => card.category === id
      )
    ) {
      categories.push({
        id,
        label: categoryLabels[id],
      })
    }
  }

  return categories
}

// ======================================
// CATEGORY VALIDATION
// ======================================

export function resolveTechnologyCategory(
  category,
  categories
) {
  return categories.some(
    (item) => item.id === category
  )
    ? category
    : 'all'
}

// ======================================
// TECHNOLOGY FILTERING
// ======================================

export function filterTechnologies(
  cards,
  category
) {
  if (category === 'all') {
    return cards
  }

  if (category === 'featured') {
    return cards.filter(
      (card) => card.featured
    )
  }

  return cards.filter(
    (card) => card.category === category
  )
}


// ======================================
// SHARED TECHNOLOGY ICON RESOLVER
// ======================================

export function resolveTechnologyIconKey(value) {

  return known.get(token(value))?.icon || 'code'
}