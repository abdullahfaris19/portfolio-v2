import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = ''

const {
  Skill,
  Experience,
  Education,
} = await import('../models/index.js')

const {
  createExperienceService,
} = await import('../services/experienceService.js')

// ========================================
// FIXTURES
// ========================================

function createSkill(data = {}) {
  return new Skill({
    name: 'Diagnostic React',
    category: 'frontend',
    level: 'intermediate',
    ...data,
  })
}

function createExperience(data = {}) {
  return new Experience({
    company: 'Diagnostic Company',
    role: 'Developer Intern',
    employmentType: 'internship',
    startDate: '2026-01-01',
    isCurrent: true,
    ...data,
  })
}

function createEducation(data = {}) {
  return new Education({
    institution: 'Diagnostic University',
    qualification: 'Bachelor of Science',
    type: 'degree',
    startYear: 2023,
    endYear: 2027,
    ...data,
  })
}

// ========================================
// SKILL VALIDATION
// ========================================

test('Skill defaults to draft publication', async () => {
  const record = createSkill()

  await record.validate()

  assert.equal(
    record.publicationStatus,
    'draft'
  )
})

test('Skill generates a stable slug', async () => {
  const record = createSkill()

  await record.validate()

  const originalSlug = record.slug

  record.name = 'Updated React Skill'

  await record.validate()

  assert.equal(
    record.slug,
    originalSlug
  )
})

test('Skill rejects invalid publication status', async () => {
  const record = createSkill({
    publicationStatus: 'invalid',
  })

  await assert.rejects(
    record.validate(),
    { name: 'ValidationError' }
  )
})

// ========================================
// EXPERIENCE VALIDATION
// ========================================

test('Experience accepts current employment', async () => {
  const record = createExperience()

  await record.validate()

  assert.equal(record.isCurrent, true)
  assert.equal(record.endDate, null)
})

test('Experience rejects inconsistent partial update', async () => {
  const record = createExperience()

  await record.validate()

  record.isCurrent = false

  await assert.rejects(
    record.validate(),
    { name: 'ValidationError' }
  )
})

test('Experience rejects end date for current employment', async () => {
  const record = createExperience({
    endDate: '2026-06-01',
  })

  await assert.rejects(
    record.validate(),
    { name: 'ValidationError' }
  )
})

test('Experience rejects reversed employment dates', async () => {
  const record = createExperience({
    isCurrent: false,
    endDate: '2025-01-01',
  })

  await assert.rejects(
    record.validate(),
    { name: 'ValidationError' }
  )
})

test('Experience accepts completed employment', async () => {
  const record = createExperience({
    isCurrent: false,
    endDate: '2026-06-01',
  })

  await record.validate()

  assert.equal(record.isCurrent, false)
})

// ========================================
// EDUCATION VALIDATION
// ========================================

test('Education defaults to draft publication', async () => {
  const record = createEducation()

  await record.validate()

  assert.equal(
    record.publicationStatus,
    'draft'
  )
})

test('Education rejects reversed years after update', async () => {
  const record = createEducation()

  await record.validate()

  record.endYear = 2020

  await assert.rejects(
    record.validate(),
    { name: 'ValidationError' }
  )
})

test('Education rejects fractional years', async () => {
  const record = createEducation({
    startYear: 2023.5,
  })

  await assert.rejects(
    record.validate(),
    { name: 'ValidationError' }
  )
})

test('Education accepts completed qualification', async () => {
  const record = createEducation({
    status: 'completed',
  })

  await record.validate()

  assert.equal(
    record.status,
    'completed'
  )
})

// ========================================
// SERVICE INTERFACE
// ========================================

test('Experience service exposes CRUD operations', () => {
  const service =
    createExperienceService()

  const methods = [
    'listRecords',
    'getRecordById',
    'createRecord',
    'updateRecord',
    'publishRecord',
    'archiveRecord',
    'draftRecord',
    'deleteRecord',
  ]

  for (const method of methods) {
    assert.equal(
      typeof service[method],
      'function',
      `${method} must be available`
    )
  }
})