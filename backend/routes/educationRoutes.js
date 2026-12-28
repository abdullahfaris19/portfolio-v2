import {
  educationController,
} from '../controllers/educationController.js'

import {
  createPublicContentRouter,
  createAdminContentRouter,
} from './contentRoutes.js'

import {
  createEducationSchema,
  updateEducationSchema,
  publicEducationQuerySchema,
  adminEducationQuerySchema,
} from '../validators/educationValidator.js'

// ========================================
// PUBLIC ROUTES
// ========================================

export function createEducationRouter(
  controller = educationController
) {
  return createPublicContentRouter({
    controller,

    querySchema:
      publicEducationQuerySchema,
  })
}

// ========================================
// ADMIN ROUTES
// ========================================

export function createAdminEducationRouter(
  controller = educationController,
  guard
) {
  return createAdminContentRouter({
    controller,

    querySchema:
      adminEducationQuerySchema,

    createSchema:
      createEducationSchema,

    updateSchema:
      updateEducationSchema,

    guard,
  })
}

export const educationRoutes =
  createEducationRouter()

export const adminEducationRoutes =
  createAdminEducationRouter()