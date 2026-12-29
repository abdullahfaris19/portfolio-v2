import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  createEducationForm,
  buildEducationPayload,
  buildEducationQuery,
  parseEducationYear,
  safeEducationUrl,
} from '../src/utils/educationForm.js'

import {
  createEducationSchema,
  updateEducationSchema,
} from '../../backend/validators/educationValidator.js'

const fields = [
  {
    name: 'institution',
    kind: 'string',
    required: true,
    minLength: 2,
    maxLength: 150,
  },
  {
    name: 'qualification',
    kind: 'string',
    required: true,
    minLength: 2,
    maxLength: 150,
  },
  {
    name: 'type',
    kind: 'enum',
    required: true,
    options: ['degree', 'diploma', 'certificate'],
  },
  {
    name: 'status',
    kind: 'enum',
    options: ['completed', 'in-progress'],
  },
  {
    name: 'startYear',
    kind: 'number',
    integer: true,
    minimum: 1900,
    maximum: 2100,
    required: true,
  },
  {
    name: 'endYear',
    kind: 'number',
    integer: true,
    minimum: 1900,
    maximum: 2100,
    acceptsNull: true,
  },
  {
    name: 'credentialUrl',
    kind: 'string',
    isUrl: true,
    acceptsEmpty: true,
  },
  {
    name: 'institutionLogo',
    kind: 'media-url',
    acceptsNull: true,
  },
  {
    name: 'featured',
    kind: 'boolean',
  },
  {
    name: 'achievements',
    kind: 'array',
    maxItems: 5,
    itemMaxLength: 150,
    acceptsEmptyArray: true,
  },
]

const fixture = {
  institution: 'Example University',
  qualification: 'Bachelor of Science',
  type: 'degree',
  startYear: 2023,
  endYear: 2027,
  status: 'in-progress',
}

function validValues(extra = {}) {
  return {
    ...createEducationForm(fields, fixture),
    ...extra,
  }
}

function readConfiguration() {
  return JSON.parse(
    readFileSync(
      new URL(
        '../src/config/educationOptions.json',
        import.meta.url
      ),
      'utf8'
    )
  )
}

test('Valid education creates a payload', () => {
  const result = buildEducationPayload(
    fields,
    validValues()
  )

  assert.deepEqual(result.errors, {})

  assert.equal(result.payload.startYear, 2023)
  assert.equal(result.payload.endYear, 2027)
})

test('Required institution cannot be empty', () => {
  const result = buildEducationPayload(
    fields,
    validValues({ institution: '' })
  )

  assert.ok(result.errors.institution)
  assert.deepEqual(result.payload, {})
})

test('Required qualification cannot be empty', () => {
  const result = buildEducationPayload(
    fields,
    validValues({ qualification: '' })
  )

  assert.ok(result.errors.qualification)
})

test('Unknown qualification type is rejected', () => {
  const result = buildEducationPayload(
    fields,
    validValues({ type: 'invalid-type' })
  )

  assert.ok(result.errors.type)
})

test('Fractional years are rejected', () => {
  assert.throws(
    () => parseEducationYear('2025.5')
  )
})

test('Non-numeric years are rejected', () => {
  assert.throws(
    () => parseEducationYear('invalid')
  )
})

test('Reversed education years are rejected', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      startYear: '2027',
      endYear: '2023',
    })
  )

  assert.ok(result.errors.endYear)
})

test('Same-year qualifications are valid', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      startYear: '2025',
      endYear: '2025',
    })
  )

  assert.deepEqual(result.errors, {})
})

test('Years below configured minimum are rejected', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      startYear: '1899',
    })
  )

  assert.ok(result.errors.startYear)
})

test('Years above configured maximum are rejected', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      endYear: '2101',
    })
  )

  assert.ok(result.errors.endYear)
})

test('Expected future graduation year is accepted', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      endYear: '2029',
      status: 'in-progress',
    })
  )

  assert.deepEqual(result.errors, {})
})

test('Updates send only modified fields', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      institution: 'Updated University',
    }),
    fixture
  )

  assert.deepEqual(result.errors, {})

  assert.deepEqual(result.payload, {
    institution: 'Updated University',
  })
})

test('A partial year update validates the existing range', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      startYear: '2028',
    }),
    fixture
  )

  assert.ok(result.errors.endYear)
})

test('Nullable end year can be cleared', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      endYear: '',
    }),
    fixture
  )

  assert.deepEqual(result.errors, {})

  assert.deepEqual(result.payload, {
    endYear: null,
  })
})

test('Unchanged education updates are rejected', () => {
  const result = buildEducationPayload(
    fields,
    validValues(),
    fixture
  )

  assert.ok(result.errors.form)
})

test('Publication and other unknown fields are excluded', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      publicationStatus: 'published',
      createdBy: 'invalid',
    })
  )

  assert.equal(
    'publicationStatus' in result.payload,
    false
  )

  assert.equal(
    'createdBy' in result.payload,
    false
  )
})

test('Unsafe credential URLs are rejected', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      credentialUrl: 'javascript:alert(1)',
    })
  )

  assert.ok(result.errors.credentialUrl)
})

test('URLs with embedded credentials are rejected', () => {
  assert.equal(
    safeEducationUrl(
      'https://user:password@example.com'
    ),
    ''
  )
})

test('Institution logo URL produces a media object', () => {
  const result = buildEducationPayload(
    fields,
    validValues({
      institutionLogo:
        'https://example.com/logo.webp',
    })
  )

  assert.deepEqual(result.errors, {})

  assert.deepEqual(
    result.payload.institutionLogo,
    {
      url: 'https://example.com/logo.webp',
    }
  )
})

test('Unchanged logo metadata is excluded from updates', () => {
  const original = {
    ...fixture,

    institutionLogo: {
      url: 'https://example.com/logo.webp',
      publicId: 'portfolio/logo',
      width: 200,
      height: 200,
    },
  }

  const values = {
    ...createEducationForm(fields, original),

    qualification: 'Updated Qualification',
  }

  const result = buildEducationPayload(
    fields,
    values,
    original
  )

  assert.deepEqual(result.errors, {})

  assert.deepEqual(result.payload, {
    qualification: 'Updated Qualification',
  })
})

test('Existing achievements can be cleared', () => {
  const original = {
    ...fixture,
    achievements: ['Academic award'],
  }

  const result = buildEducationPayload(
    fields,

    {
      ...createEducationForm(fields, original),
      achievements: '',
    },

    original
  )

  assert.deepEqual(result.errors, {})

  assert.deepEqual(result.payload, {
    achievements: [],
  })
})

test('Explicit false boolean values are preserved', () => {
  const result = buildEducationPayload(
    fields,
    validValues({ featured: 'false' })
  )

  assert.deepEqual(result.errors, {})

  assert.equal(
    result.payload.featured,
    false
  )
})

test('Education query accepts only supported filters', () => {
  const filters = {
    search: {
      kind: 'search',
      maxLength: 100,
    },

    type: {
      kind: 'enum',
      options: ['degree', 'diploma'],
    },

    status: {
      kind: 'enum',
      options: ['completed', 'in-progress'],
    },
  }

  const result = buildEducationQuery(
    filters,

    {
      search: 'University',
      type: 'degree',
      status: 'invalid-status',
      unsupported: 'invalid',
    },

    2
  )

  assert.deepEqual(result, {
    page: 2,
    limit: 10,
    search: 'University',
    type: 'degree',
  })
})

test('Generated configuration includes required education fields', () => {
  const config = readConfiguration()

  const names = config.createFields.map(
    (field) => field.name
  )

  for (const name of [
    'institution',
    'qualification',
    'startYear',
    'endYear',
  ]) {
    assert.ok(
      names.includes(name),
      `Missing ${name}`
    )
  }

  assert.equal(
    names.includes('publicationStatus'),
    false
  )
})

test('Generated configuration produces a valid backend create payload', () => {
  const config = readConfiguration()

  const values = {
    ...createEducationForm(
      config.createFields
    ),

    ...Object.fromEntries(
      Object.entries(fixture).map(
        ([name, value]) => [
          name,
          String(value),
        ]
      )
    ),
  }

  const result = buildEducationPayload(
    config.createFields,
    values
  )

  assert.deepEqual(result.errors, {})

  const validation = createEducationSchema
    .safeParse(result.payload)

  assert.equal(
    validation.success,
    true,

    validation.success
      ? undefined
      : JSON.stringify(
          validation.error.issues
        )
  )
})

test('Generated configuration produces a valid backend update payload', () => {
  const config = readConfiguration()

  const result = buildEducationPayload(
    config.updateFields,

    {
      ...createEducationForm(
        config.updateFields,
        fixture
      ),

      status: 'completed',
    },

    fixture
  )

  assert.deepEqual(result.errors, {})

  const validation = updateEducationSchema
    .safeParse(result.payload)

  assert.equal(
    validation.success,
    true,

    validation.success
      ? undefined
      : JSON.stringify(
          validation.error.issues
        )
  )
})