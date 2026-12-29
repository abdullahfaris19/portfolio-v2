import test from 'node:test'

import assert from 'node:assert/strict'

import {
  readFileSync,
} from 'node:fs'

import {
  createSkillForm,
  buildSkillPayload,
  buildSkillQuery,
  getSafeSkillUrl,
  getSkillColor,
} from '../src/utils/skillForm.js'

const fields = [
  {
    name: 'name',
    kind: 'text',
    required: true,
    minLength: 2,
    maxLength: 80,
  },

  {
    name: 'slug',
    kind: 'text',
    required: false,
  },

  {
    name: 'category',
    kind: 'select',
    required: true,
    options: ['frontend', 'backend'],
  },

  {
    name: 'level',
    kind: 'select',
    required: true,
    options: ['intermediate', 'advanced'],
  },

  {
    name: 'iconUrl',
    kind: 'text',
    required: false,
    acceptsEmpty: true,
  },

  {
    name: 'color',
    kind: 'text',
    required: false,
    pattern: '^#[0-9a-fA-F]{6}$',
  },

  {
    name: 'featured',
    kind: 'boolean',
    required: false,
  },

  {
    name: 'displayOrder',
    kind: 'number',
    required: false,
    integer: true,
    minimum: 0,
    maximum: 100000,
  },
]

const updateFields = fields.filter(
  (field) => field.name !== 'slug'
)

const record = {
  name: 'React',
  slug: 'react',
  category: 'frontend',
  level: 'intermediate',
  iconUrl: 'https://example.com/react.svg',
  color: '#61DAFB',
  featured: true,
  displayOrder: 1,
  publicationStatus: 'published',
}

test('Valid skill creation produces a payload', () => {
  const result = buildSkillPayload(
    fields,

    createSkillForm(fields, record)
  )

  assert.deepEqual(result.errors, {})

  assert.equal(result.payload.name, 'React')

  assert.equal(result.payload.displayOrder, 1)

  assert.equal(result.payload.featured, true)

  assert.equal(
    'publicationStatus' in result.payload,
    false
  )
})

test('Missing required skill name is rejected', () => {
  const form = createSkillForm(fields, record)

  form.name = ''

  const result = buildSkillPayload(fields, form)

  assert.ok(result.errors.name)
})

test('Invalid skill category is rejected', () => {
  const form = createSkillForm(fields, record)

  form.category = 'invalid'

  const result = buildSkillPayload(fields, form)

  assert.ok(result.errors.category)
})

test('Invalid display order is rejected', () => {
  const form = createSkillForm(fields, record)

  form.displayOrder = '-1'

  const result = buildSkillPayload(fields, form)

  assert.ok(result.errors.displayOrder)
})

test('Blank optional creation fields are omitted', () => {
  const form = createSkillForm(fields, record)

  form.slug = ''
  form.iconUrl = ''

  const result = buildSkillPayload(fields, form)

  assert.equal(
    'slug' in result.payload,
    false
  )

  assert.equal(
    'iconUrl' in result.payload,
    false
  )
})

test('Editing sends only changed fields', () => {
  const form = createSkillForm(
    updateFields,
    record
  )

  form.level = 'advanced'

  const result = buildSkillPayload(
    updateFields,

    form,

    record
  )

  assert.deepEqual(
    result.payload,
    { level: 'advanced' }
  )

  assert.deepEqual(result.errors, {})
})

test('Immutable fields are not included in skill updates', () => {
  const form = createSkillForm(
    updateFields,
    record
  )

  form.slug = 'changed'

  form.publicationStatus = 'archived'

  form.name = 'React.js'

  const result = buildSkillPayload(
    updateFields,

    form,

    record
  )

  assert.deepEqual(
    result.payload,
    { name: 'React.js' }
  )
})

test('Unchanged skill edits are rejected', () => {
  const form = createSkillForm(
    updateFields,
    record
  )

  const result = buildSkillPayload(
    updateFields,
    form,
    record
  )

  assert.ok(result.errors.form)
})

test('Clearable optional skill fields can be removed', () => {
  const form = createSkillForm(
    updateFields,
    record
  )

  form.iconUrl = ''

  const result = buildSkillPayload(
    updateFields,
    form,
    record
  )

  assert.deepEqual(
    result.payload,
    { iconUrl: '' }
  )
})

test('Fields that cannot be cleared are rejected', () => {
  const form = createSkillForm(
    updateFields,
    record
  )

  form.color = ''

  const result = buildSkillPayload(
    updateFields,
    form,
    record
  )

  assert.ok(result.errors.color)
})

test('Unsafe icon URLs are rejected', () => {
  assert.equal(
    getSafeSkillUrl('javascript:alert(1)'),
    ''
  )

  assert.equal(
    getSafeSkillUrl(
      'https://user:password@example.com/icon.png'
    ),
    ''
  )
})

test('Invalid technology colors are rejected', () => {
  const form = createSkillForm(fields, record)

  form.color = 'invalid'

  const result = buildSkillPayload(fields, form)

  assert.ok(result.errors.color)

  assert.equal(
    getSkillColor('invalid'),
    '#60a5fa'
  )
})

test('Skill query includes only supported filters', () => {
  const result = buildSkillQuery(
    {
      page: 2,
      category: 'frontend',
      level: 'invalid',
      publicationStatus: 'draft',
      search: ' React ',
      featured: 'true',
      sort: 'invalid',
    },

    {
      categories: ['frontend', 'backend'],
      levels: ['intermediate', 'advanced'],
      publicationStatuses: [
        'draft',
        'published',
        'archived',
      ],
      sorts: ['display-order'],
      featuredSupported: true,
      searchMaxLength: 100,
    }
  )

  assert.deepEqual(result, {
    page: 2,
    limit: 10,
    search: 'React',
    category: 'frontend',
    publicationStatus: 'draft',
    featured: 'true',
  })
})

test('Generated configuration contains valid skill fields', () => {
  const config = JSON.parse(
    readFileSync(
      new URL(
        '../src/config/skillOptions.json',
        import.meta.url
      ),

      'utf8'
    )
  )

  assert.ok(config.filters.categories.length)

  assert.ok(config.filters.levels.length)

  assert.ok(
    config.createFields.some(
      (field) => field.name === 'name'
    )
  )

  assert.equal(
    config.updateFields.some(
      (field) => field.name === 'slug'
    ),
    false
  )

  assert.equal(
    config.createFields.some(
      (field) =>
        field.name === 'publicationStatus'
    ),
    false
  )
})