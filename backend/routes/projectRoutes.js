import { Router } from 'express'

import {
  projectController,
} from '../controllers/projectController.js'

import {
  validateRequest,
} from '../middleware/validateMiddleware.js'

import {
  publicProjectQuerySchema,
  featuredProjectQuerySchema,
  projectSlugParamsSchema,
} from '../validators/projectValidator.js'

export function createProjectRouter(
  controller = projectController
) {
  const router = Router()

  router.get(
    '/',
    validateRequest({
      query: publicProjectQuerySchema,
    }),
    controller.getProjects
  )

  router.get(
    '/featured',
    validateRequest({
      query: featuredProjectQuerySchema,
    }),
    controller.getFeaturedProjects
  )

  router.get(
    '/:slug',
    validateRequest({
      params: projectSlugParamsSchema,
    }),
    controller.getProjectBySlug
  )

  return router
}

export default createProjectRouter()