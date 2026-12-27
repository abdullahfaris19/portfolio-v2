import { Router } from 'express'

import {
  projectController,
} from '../controllers/projectController.js'

import {
  developmentAdminGuard,
} from '../middleware/developmentAdminMiddleware.js'

import {
  validateRequest,
} from '../middleware/validateMiddleware.js'

import {
  adminProjectQuerySchema,
  projectIdParamsSchema,
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidator.js'

export function createAdminProjectRouter(
  controller = projectController
) {
  const router = Router()

  // Protect every administrative route.
  router.use(developmentAdminGuard)

  router.get(
    '/',
    validateRequest({
      query: adminProjectQuerySchema,
    }),
    controller.getAdminProjects
  )

  router.get(
    '/:id',
    validateRequest({
      params: projectIdParamsSchema,
    }),
    controller.getAdminProjectById
  )

  router.post(
    '/',
    validateRequest({
      body: createProjectSchema,
    }),
    controller.createProject
  )

  router.patch(
    '/:id',
    validateRequest({
      params: projectIdParamsSchema,
      body: updateProjectSchema,
    }),
    controller.updateProject
  )

  router.patch(
    '/:id/publish',
    validateRequest({
      params: projectIdParamsSchema,
    }),
    controller.publishProject
  )

  router.patch(
    '/:id/archive',
    validateRequest({
      params: projectIdParamsSchema,
    }),
    controller.archiveProject
  )

  router.patch(
    '/:id/draft',
    validateRequest({
      params: projectIdParamsSchema,
    }),
    controller.draftProject
  )

  router.delete(
    '/:id',
    validateRequest({
      params: projectIdParamsSchema,
    }),
    controller.deleteProject
  )

  return router
}

export default createAdminProjectRouter()