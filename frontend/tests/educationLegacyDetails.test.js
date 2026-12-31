import test from 'node:test'
import assert from 'node:assert/strict'

import {
  adaptEducationContent,
  resolveLegacyEducationDetails,
} from '../src/utils/educationAdapter.js'

const ACCOUNTING_ID = 'a'.repeat(24)
const ENGLISH_ID = 'b'.repeat(24)
const ADVANCED_ID = 'c'.repeat(24)

const legacyMap = {
  [ACCOUNTING_ID]: 'cloud-accounting',

  [ENGLISH_ID]: 'english-diploma',

  [ADVANCED_ID]: 'advanced-level',
}

const accounting = {
  id: ACCOUNTING_ID,

  institution: 'Upbright Academy',

  qualification:
    'Diploma in Cloud Based Accounting',

  type: 'diploma',

  status: 'completed',

  publicationStatus: 'published',

  endYear: 2025,

  startYear: null,

  achievements: ['Cloud Accounting'],
}

test('Explicit mapping restores original precise completion date', () => {
  const result = adaptEducationContent(
    [accounting],

    legacyMap
  )

  assert.equal(
    result.timeline[0].period,
    'Completed November 2025'
  )

  assert.equal(
    result.qualifications[0].date,
    '30 November 2025'
  )

  assert.equal(
    result.qualifications[0].title,
    'Cloud Based Accounting'
  )
})

test('Unmapped records do not receive legacy dates', () => {
  const result = adaptEducationContent(
    [accounting],

    {}
  )

  assert.equal(
    result.qualifications[0].date,
    '2025'
  )
})

test('Changing completion year disables outdated legacy metadata', () => {
  const result = adaptEducationContent(
    [
      {
        ...accounting,

        endYear: 2026,
      },
    ],

    legacyMap
  )

  assert.equal(
    result.qualifications[0].date,
    '2026'
  )

  assert.equal(
    result.timeline[0].period,
    'Completed 2026'
  )
})

test('Updated institution or qualification removes old legacy details', () => {
  assert.equal(
    resolveLegacyEducationDetails(
      {
        ...accounting,

        institution: 'Updated institution',
      },

      legacyMap
    ),

    null
  )

  assert.equal(
    resolveLegacyEducationDetails(
      {
        ...accounting,

        qualification: 'Updated qualification',
      },

      legacyMap
    ),

    null
  )
})

test('English diploma retains its qualification title and issuer', () => {
  const result = adaptEducationContent(
    [
      {
        id: ENGLISH_ID,

        institution: 'ACN Campus',

        qualification: 'Diploma in English',

        type: 'diploma',

        status: 'completed',

        endYear: 2021,
      },
    ],

    legacyMap
  )

  assert.equal(
    result.qualifications[0].title,
    'English Language'
  )

  assert.equal(
    result.qualifications[0].issuer,
    'ACN Campus'
  )
})

test('Advanced Level preserves the documented grade badge', () => {
  const result = adaptEducationContent(
    [
      {
        id: ADVANCED_ID,

        institution: 'Arts Stream',

        qualification: 'G.C.E. Advanced Level',

        type: 'school',

        status: 'completed',

        endYear: 2022,

        grade: '3 A Passes',
      },
    ],

    legacyMap
  )

  assert.equal(
    result.qualifications[0].type,
    '3 A Passes'
  )

  assert.equal(
    result.qualifications[0].icon,
    'award'
  )
})

test('Draft and archived records do not appear on the public timeline', () => {
  const result = adaptEducationContent(
    [
      {
        ...accounting,

        publicationStatus: 'draft',
      },

      {
        ...accounting,

        publicationStatus: 'archived',
      },
    ],

    legacyMap
  )

  assert.deepEqual(
    result,

    {
      timeline: [],
      qualifications: [],
    }
  )
})

test('New start year keeps the updated academic period', () => {
  const result = adaptEducationContent(
    [
      {
        ...accounting,

        startYear: 2024,
      },
    ],

    legacyMap
  )

  assert.equal(
    result.timeline[0].period,
    '2024 — 2025'
  )
})