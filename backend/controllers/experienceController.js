import {
  experienceService,
} from '../services/experienceService.js'

import {
  createContentController,
} from './contentController.js'

export function createExperienceController(
  service = experienceService
) {
  return createContentController(
    service,
    'Experience'
  )
}

export const experienceController =
  createExperienceController()