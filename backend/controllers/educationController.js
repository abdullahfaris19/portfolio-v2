import {
  educationService,
} from '../services/educationService.js'

import {
  createContentController,
} from './contentController.js'

export function createEducationController(
  service = educationService
) {
  return createContentController(
    service,
    'Education'
  )
}

export const educationController =
  createEducationController()