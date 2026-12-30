import test from 'node:test'

import assert from 'node:assert/strict'

import {
  adaptPublicData,
} from '../src/utils/publicContentAdapters.js'

import {
  safeTechnologyIconUrl,
  adaptTechnologyCards,
  getTechnologyCategories,
  resolveTechnologyCategory,
  filterTechnologies,
} from '../src/utils/technologyAdapter.js'

// ======================================
// TEST DATA
// ======================================

function skill(overrides = {}) {
  return {
    _id: 'skill-1',

    name: 'React.js',

    slug: 'react-js',

    category: 'frontend',

    level: 'intermediate',

    iconKey: '',

    color: '#61DAFB',

    featured: true,

    displayOrder: 2,

    publicationStatus: 'published',

    ...overrides,
  }
}

function adapt(...records) {

  const groups =
    records.map((record) => ({
      category: record.category,

      skills: [record],
    }))

  return adaptTechnologyCards(
    adaptPublicData(
      'groupedSkills',
      { groups }
    )
  )
}

// ======================================
// EMPTY API RESPONSE
// ======================================

test(
  'Empty API does not insert static technologies',

  () => {
    assert.deepEqual(adapt(), [])

    assert.deepEqual(
      adaptTechnologyCards(null),
      []
    )
  }
)

// ======================================
// ICON MAPPING
// ======================================

test(
  'React alias reuses the existing brand icon',

  () => {
    const [card] = adapt(skill())

    assert.equal(card.icon, 'react')

    assert.equal(card.color, '#61DAFB')

    assert.equal(card.level, 'Intermediate')

    assert.equal(card.featured, true)
  }
)

test(
  'Explicit icon key takes priority over skill name',

  () => {
    const [card] = adapt(
      skill({
        iconKey: 'node-js',
      })
    )

    assert.equal(card.icon, 'node')
  }
)

test(
  'Unknown technology uses a generic code icon',

  () => {
    const [card] = adapt(
      skill({
        name: 'New Technology',

        slug: 'new-technology',

        color: 'invalid',
      })
    )

    assert.equal(card.icon, 'code')

    assert.equal(
      card.color,
      'var(--color-text)'
    )
  }
)

test(
  'Known technology retains brand color when API color is invalid',

  () => {
    const [card] = adapt(
      skill({
        color: 'invalid',
      })
    )

    assert.equal(card.color, '#61DAFB')
  }
)

// ======================================
// URL SECURITY
// ======================================

test(
  'HTTPS image accepted; unsafe URLs rejected',

  () => {

    const url =
      'https://res.cloudinary.com/demo/image/upload/icon.png'

    const [card] = adapt(
      skill({
        iconUrl: url,
      })
    )

    assert.equal(card.iconUrl, url)

    for (const value of [
      'javascript:alert(1)',

      'data:image/png;base64,abc',

      'http://example.com/icon.png',

      'https://user:pass@example.com/a',

      '//example.com/icon.png',

      'invalid',
    ]) {
      assert.equal(
        safeTechnologyIconUrl(value),
        ''
      )
    }
  }
)

// ======================================
// PUBLICATION SECURITY
// ======================================

test(
  'Public adapter rejects draft and archived records',

  () => {
    for (const status of [
      'draft',
      'archived',
    ]) {

      assert.throws(
        () =>
          adapt(
            skill({
              publicationStatus: status,
            })
          )
      )
    }
  }
)

// ======================================
// DISPLAY ORDER
// ======================================

test(
  'Cards use display order and stable IDs without duplicates',

  () => {
    const cards = adapt(

      skill(),

      skill(),

      skill({
        _id: 'skill-2',

        name: 'Python',

        slug: 'python',

        category: 'programming',

        displayOrder: 1,
      })
    )

    assert.deepEqual(
      cards.map((card) => card.id),

      [
        'skill-2',

        'skill-1',
      ]
    )
  }
)

// ======================================
// DYNAMIC CATEGORIES
// ======================================

test(
  'Programming maps to Languages; only populated categories appear',

  () => {

    const categories =
      getTechnologyCategories(
        adapt(
          skill({
            category: 'programming',
          })
        )
      )

    assert.deepEqual(
      categories,

      [
        {
          id: 'all',
          label: 'All',
        },

        {
          id: 'featured',
          label: 'Featured',
        },

        {
          id: 'programming',
          label: 'Languages',
        },
      ]
    )
  }
)

// ======================================
// FILTERING
// ======================================

test(
  'Category and featured filtering use loaded records',

  () => {

    const cards = adapt(

      skill(),

      skill({
        _id: 'skill-2',

        category: 'backend',

        featured: false,
      })
    )

    assert.equal(
      filterTechnologies(cards, 'all').length,
      2
    )

    assert.equal(
      filterTechnologies(cards, 'frontend').length,
      1
    )

    assert.equal(
      filterTechnologies(cards, 'featured').length,
      1
    )

    assert.deepEqual(
      filterTechnologies(cards, 'design'),
      []
    )
  }
)

test(
  'Removed category safely resolves to All',

  () => {

    const categories =
      getTechnologyCategories([])

    assert.equal(
      resolveTechnologyCategory(
        'featured',
        categories
      ),

      'all'
    )

    assert.equal(
      resolveTechnologyCategory(
        'all',
        categories
      ),

      'all'
    )
  }
)

test(
  'No featured filter for records without featured flag',

  () => {

    const cards = adapt(
      skill({
        featured: false,
      })
    )

    assert.equal(

      getTechnologyCategories(cards)
        .some(
          (category) =>
            category.id === 'featured'
        ),

      false
    )
  }
)