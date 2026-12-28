import {
  Education,
} from '../models/index.js'

import {
  createContentService,
} from './contentService.js'

// ========================================
// PUBLIC FIELDS
// ========================================

const publicFields = [
  'institution',
  'qualification',
  'fieldOfStudy',
  'type',
  'startYear',
  'endYear',
  'status',
  'grade',
  'description',
  'achievements',
  'credentialUrl',
  'displayOrder',
].join(' ')

// ========================================
// WRITABLE FIELDS
// ========================================

const writableFields = [
  'institution',
  'qualification',
  'fieldOfStudy',
  'type',
  'startYear',
  'endYear',
  'status',
  'grade',
  'description',
  'achievements',
  'credentialUrl',
  'displayOrder',
]

// ========================================
// SERVICE FACTORY
// ========================================

export function createEducationService(
  Model = Education
) {
  return createContentService({
    Model,

    resourceName: 'Education',

    publicFields,

    writableFields,

    searchFields: [
      'institution',
      'qualification',
      'fieldOfStudy',
      'description',
    ],

    filterFields: [
      'type',
      'status',
    ],

    defaultSort: {
      displayOrder: 1,
      endYear: -1,
      startYear: -1,
      _id: 1,
    },
  })
}

export const educationService =
  createEducationService()