import test from 'node:test'

import assert from 'node:assert/strict'

import {
  readFileSync,
} from 'node:fs'

import {
  isCalendarDate,
  toExperienceDateInput,
  createExperienceForm,
  validateExperienceDates,
  buildExperiencePayload,
  buildExperienceQuery,
} from '../src/utils/experienceForm.js'

const fields = [
  {
    name: 'company',
    kind: 'text',
    required: true,
  },

  {
    name: 'role',
    kind: 'text',
    required: true,
  },

  {
    name: 'employmentType',
    kind: 'select',
    required: true,
    options: ['internship'],
  },

  {
    name: 'workMode',
    kind: 'select',
    required: true,
    options: ['remote', 'hybrid', 'onsite'],
  },

  {
    name: 'startDate',
    kind: 'date',
    required: true,
  },

  {
    name: 'endDate',
    kind: 'date',
    acceptsNull: true,
  },

  {
    name: 'isCurrent',
    kind: 'boolean',
  },

  {
    name: 'companyWebsite',
    kind: 'text',
    acceptsEmpty: true,
  },

  {
    name: 'relatedProjects',
    kind: 'string-array',
  },

  {
    name: 'responsibilities',
    kind: 'string-array',
  },
]

const original = {
  company: 'Test Company',

  role: 'Developer Intern',

  employmentType: 'internship',

  workMode: 'remote',

  startDate: '2026-01-01T00:00:00.000Z',

  endDate: null,

  isCurrent: true,

  companyWebsite: '',

  relatedProjects: [],

  responsibilities: [],
}

function validForm() {
  return createExperienceForm(
    fields,
    original
  )
}

test('Current experience creation uses a null end date', () => {
  const result = buildExperiencePayload(
    fields,
    validForm()
  )

  assert.deepEqual(result.errors, {})

  assert.equal(result.payload.isCurrent, true)

  assert.equal(result.payload.endDate, null)

  assert.equal(
    result.payload.startDate,
    '2026-01-01'
  )
})

test('Completed experience accepts valid dates', () => {
  const form = validForm()

  form.isCurrent = false
  form.endDate = '2026-06-30'

  const result = buildExperiencePayload(
    fields,
    form
  )

  assert.deepEqual(result.errors, {})

  assert.equal(
    result.payload.endDate,
    '2026-06-30'
  )
})

test('Missing start date is rejected', () => {
  const form = validForm()

  form.startDate = ''

  assert.ok(
    validateExperienceDates(form).startDate
  )
})

test('Invalid calendar dates are rejected', () => {
  assert.equal(
    isCalendarDate('2026-02-29'),
    false
  )

  assert.equal(
    isCalendarDate('2028-02-29'),
    true
  )
})

test('Current employment rejects an end date', () => {
  const form = validForm()

  form.endDate = '2026-06-30'

  assert.ok(
    validateExperienceDates(form).endDate
  )
})

test('Completed employment requires an end date', () => {
  const form = validForm()

  form.isCurrent = false

  assert.ok(
    validateExperienceDates(form).endDate
  )
})

test('Reversed experience dates are rejected', () => {
  const form = validForm()

  form.isCurrent = false

  form.endDate = '2025-12-31'

  assert.ok(
    validateExperienceDates(form).endDate
  )
})

test('Same-day employment dates are valid', () => {
  const form = validForm()

  form.isCurrent = false

  form.endDate = form.startDate

  assert.deepEqual(
    validateExperienceDates(form),

    {}
  )
})

test('MongoDB ISO dates are converted for date inputs', () => {
  assert.equal(
    toExperienceDateInput(
      '2026-12-04T00:00:00.000Z'
    ),

    '2026-12-04'
  )
})

test('Date modifications include all three date fields', () => {
  const form = validForm()

  form.startDate = '2026-01-02'

  const result = buildExperiencePayload(
    fields,

    form,

    original
  )

  assert.deepEqual(result.payload, {
    startDate: '2026-01-02',

    isCurrent: true,

    endDate: null,
  })

  assert.deepEqual(result.errors, {})
})

test('Switching completed employment to current clears the end date', () => {
  const completed = {
    ...original,

    isCurrent: false,

    endDate: '2026-06-30T00:00:00.000Z',
  }

  const form = createExperienceForm(
    fields,
    completed
  )

  form.isCurrent = true

  form.endDate = ''

  const result = buildExperiencePayload(
    fields,

    form,

    completed
  )

  assert.deepEqual(result.payload, {
    startDate: '2026-01-01',

    isCurrent: true,

    endDate: null,
  })
})

test('Unrelated updates send only changed fields', () => {
  const form = validForm()

  form.role = 'Software Developer'

  const result = buildExperiencePayload(
    fields,

    form,

    original
  )

  assert.deepEqual(result.payload, {
    role: 'Software Developer',
  })

  assert.deepEqual(result.errors, {})
})

test('Unchanged experience updates are rejected', () => {
  const result = buildExperiencePayload(
    fields,

    validForm(),

    original
  )

  assert.ok(result.errors.form)
})

test('Invalid related project identifiers are rejected', () => {
  const form = validForm()

  form.relatedProjects = 'invalid-id'

  const result = buildExperiencePayload(
    fields,
    form
  )

  assert.ok(result.errors.relatedProjects)
})

test('Duplicate related project identifiers are rejected', () => {
  const form = validForm()

  const id = '507f1f77bcf86cd799439011'

  form.relatedProjects = `${id}\n${id}`

  const result = buildExperiencePayload(
    fields,
    form
  )

  assert.ok(result.errors.relatedProjects)
})

test('Populated related projects are converted to IDs', () => {
  const id = '507f1f77bcf86cd799439011'

  const form = createExperienceForm(
    fields,

    {
      ...original,

      relatedProjects: [
        {
          _id: id,
          title: 'Example project',
        },
      ],
    }
  )

  assert.equal(
    form.relatedProjects,

    id
  )
})

test('Unsafe company website URLs are rejected', () => {
  const form = validForm()

  form.companyWebsite = 'javascript:alert(1)'

  const result = buildExperiencePayload(
    fields,

    form
  )

  assert.ok(result.errors.companyWebsite)
})

test('Experience queries include only supported filters', () => {
  const result = buildExperienceQuery(
    {
      page: 2,

      search: ' Developer ',

      employmentType: 'internship',

      workMode: 'invalid',

      publicationStatus: 'draft',

      isCurrent: 'true',

      sort: 'invalid',
    },

    {
      employmentTypes: ['internship'],

      workModes: ['remote'],

      publicationStatuses: [
        'draft',
        'published',
        'archived',
      ],

      sorts: ['display-order'],

      currentSupported: true,

      featuredSupported: false,

      searchMaxLength: 100,
    }
  )

  assert.deepEqual(result, {
    page: 2,

    limit: 10,

    search: 'Developer',

    employmentType: 'internship',

    publicationStatus: 'draft',

    isCurrent: 'true',
  })
})

test('Generated experience configuration supports date management', () => {
  const config = JSON.parse(
    readFileSync(
      new URL(
        '../src/config/experienceOptions.json',

        import.meta.url
      ),

      'utf8'
    )
  )

  for (const field of [
    'startDate',
    'endDate',
    'isCurrent',
  ]) {
    assert.ok(
      config.createFields.some(
        (item) => item.name === field
      )
    )

    assert.ok(
      config.updateFields.some(
        (item) => item.name === field
      )
    )
  }

  const endDate = config.updateFields.find(
    (field) => field.name === 'endDate'
  )

  assert.equal(endDate.acceptsNull, true)
})