import {
  Experience,
  Project,
} from '../models/index.js'

import ApiError from '../utils/ApiError.js'

import {
  createContentService,
} from './contentService.js'

// ========================================
// PUBLIC FIELD ALLOWLIST
// ========================================

const publicFields = [
  'company',
  'role',
  'employmentType',
  'location',
  'workMode',
  'companyWebsite',
  'companyLogo.url',
  'companyLogo.alt',
  'companyLogo.width',
  'companyLogo.height',
  'companyLogo.format',
  'startDate',
  'endDate',
  'isCurrent',
  'description',
  'responsibilities',
  'achievements',
  'technologies',
  'displayOrder',
].join(' ')

// ========================================
// WRITABLE FIELDS
// ========================================

const writableFields = [
  'company',
  'role',
  'employmentType',
  'location',
  'workMode',
  'companyWebsite',
  'companyLogo',
  'startDate',
  'endDate',
  'isCurrent',
  'description',
  'responsibilities',
  'achievements',
  'technologies',
  'relatedProjects',
  'displayOrder',
]

// ========================================
// SERVICE FACTORY
// ========================================

export function createExperienceService(
  Model = Experience,
  ProjectModel = Project
) {
  async function validateDocument(record) {
    const projectIds = [
      ...new Set(
        (record.relatedProjects || [])
          .map((id) => String(id))
      ),
    ]

    if (!projectIds.length) {
      return
    }

    const existingCount =
      await ProjectModel.countDocuments({
        _id: {
          $in: projectIds,
        },
      }).exec()

    if (
      existingCount !== projectIds.length
    ) {
      throw new ApiError(
        400,
        'One or more related projects do not exist.'
      )
    }
  }

  return createContentService({
    Model,

    resourceName: 'Experience',

    publicFields,

    writableFields,

    searchFields: [
      'company',
      'role',
      'description',
      'technologies',
    ],

    filterFields: [
      'employmentType',
      'isCurrent',
      'workMode',
    ],

    defaultSort: {
      displayOrder: 1,
      isCurrent: -1,
      startDate: -1,
      _id: 1,
    },

    validateDocument,
  })
}

export const experienceService =
  createExperienceService()