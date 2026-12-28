import {
  experienceController,
} from '../controllers/experienceController.js'

import {
  createPublicContentRouter,
  createAdminContentRouter,
} from './contentRoutes.js'

import {
  createExperienceSchema,
  updateExperienceSchema,
  publicExperienceQuerySchema,
  adminExperienceQuerySchema,
} from '../validators/experienceValidator.js'

// ========================================
// PUBLIC ROUTES
// ========================================

export function createExperienceRouter(
  controller = experienceController
) {
  return createPublicContentRouter({
    controller,

    querySchema:
      publicExperienceQuerySchema,
  })
}

// ========================================
// ADMIN ROUTES
// ========================================

export function createAdminExperienceRouter(
  controller = experienceController,
  guard
) {
  return createAdminContentRouter({
    controller,

    querySchema:
      adminExperienceQuerySchema,

    createSchema:
      createExperienceSchema,

    updateSchema:
      updateExperienceSchema,

    guard,
  })
}

export const experienceRoutes =
  createExperienceRouter()

export const adminExperienceRoutes =
  createAdminExperienceRouter()