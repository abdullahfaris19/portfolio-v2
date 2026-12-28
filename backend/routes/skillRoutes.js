import {
  skillController,
} from '../controllers/skillController.js'

import {
  createPublicContentRouter,
  createAdminContentRouter,
} from './contentRoutes.js'

import {
  validateRequest,
} from '../middleware/validateMiddleware.js'

import {
  createSkillSchema,
  updateSkillSchema,
  publicSkillQuerySchema,
  adminSkillQuerySchema,
  groupedSkillQuerySchema,
} from '../validators/skillValidator.js'

// ========================================
// PUBLIC SKILL ROUTES
// ========================================

export function createSkillRouter(
  controller = skillController
) {
  const router = createPublicContentRouter({
    controller,

    querySchema: publicSkillQuerySchema,
  })

  router.get(
    '/grouped',
    validateRequest({
      query: groupedSkillQuerySchema,
    }),
    controller.getGroupedSkills
  )

  return router
}

// ========================================
// ADMIN SKILL ROUTES
// ========================================

export function createAdminSkillRouter(
  controller = skillController,
  guard
) {
  return createAdminContentRouter({
    controller,

    querySchema: adminSkillQuerySchema,

    createSchema: createSkillSchema,

    updateSchema: updateSkillSchema,

    guard,
  })
}

export const skillRoutes =
  createSkillRouter()

export const adminSkillRoutes =
  createAdminSkillRouter()