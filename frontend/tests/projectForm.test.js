import test from 'node:test'
import assert from 'node:assert/strict'

import {
  makeProjectForm,
  validateProjectForm,
  buildProjectPayload,
} from '../src/utils/projectForm.js'

const options = {
  categories: ['frontend', 'other'],
  statuses: ['in-progress', 'completed'],
}

function validForm() {
  return {
    ...makeProjectForm(undefined, options),
    title: 'Portfolio CRUD Project',
    shortDescription: 'A valid test project.',
    description: 'Detailed project description.',
    technologies: 'React\nNode.js',
    category: 'frontend',
    status: 'completed',
  }
}

test('Valid project form passes validation', () => {
  assert.deepEqual(
    validateProjectForm(validForm(), options),
    {}
  )
})

test('Missing project title is rejected', () => {
  const values = {
    ...validForm(),
    title: '',
  }

  const errors = validateProjectForm(values, options)

  assert.ok(errors.title)
})

test('Unknown project category is rejected', () => {
  const values = {
    ...validForm(),
    category: 'invalid-category',
  }

  assert.ok(
    validateProjectForm(values, options).category
  )
})

test('Unsafe URL scheme is rejected', () => {
  const values = {
    ...validForm(),
    github: 'javascript:alert(1)',
  }

  assert.ok(
    validateProjectForm(values, options).github
  )
})

test('End date before start date is rejected', () => {
  const values = {
    ...validForm(),
    startDate: '2026-12-20',
    endDate: '2026-12-01',
  }

  assert.ok(
    validateProjectForm(values, options).endDate
  )
})

test('Reserved project slug is rejected', () => {
  const values = {
    ...validForm(),
    slug: 'featured',
  }

  assert.ok(
    validateProjectForm(values, options).slug
  )
})

test('Technologies are converted into an array', () => {
  const payload = buildProjectPayload(validForm())

  assert.deepEqual(
    payload.technologies,
    ['React', 'Node.js']
  )
})

test('Create payload does not set publication status', () => {
  const payload = buildProjectPayload(validForm())

  assert.equal(
    Object.hasOwn(payload, 'publicationStatus'),
    false
  )
})

test('Update sends only changed fields', () => {
  const initial = validForm()

  const values = {
    ...initial,
    title: 'Updated project title',
  }

  assert.deepEqual(
    buildProjectPayload(values, initial),
    {
      title: 'Updated project title',
    }
  )
})

test('Nested link updates preserve unchanged links', () => {
  const initial = {
    ...validForm(),
    github: 'https://github.com/example/repository',
  }

  const values = {
    ...initial,
    liveDemo: 'https://example.com',
  }

  assert.deepEqual(
    buildProjectPayload(values, initial),
    {
      links: {
        liveDemo: 'https://example.com',
      },
    }
  )
})

test('Update cannot change the project slug', () => {
  const initial = {
    ...validForm(),
    slug: 'original-project',
  }

  const values = {
    ...initial,
    slug: 'modified-project',
  }

  assert.deepEqual(
    buildProjectPayload(values, initial),
    {}
  )
})

test('Unchanged project produces empty update payload', () => {
  const initial = validForm()

  assert.deepEqual(
    buildProjectPayload(initial, initial),
    {}
  )
})

test('Existing media is excluded from normal updates', () => {
  const initial = validForm()

  const values = {
    ...initial,
    title: 'Updated title',
    coverImage: {
      url: 'https://example.com/cover.webp',
    },
    gallery: [],
  }

  const payload = buildProjectPayload(values, initial)

  assert.equal(
    Object.hasOwn(payload, 'coverImage'),
    false
  )

  assert.equal(
    Object.hasOwn(payload, 'gallery'),
    false
  )
})