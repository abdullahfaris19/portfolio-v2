import { Router } from 'express'

import {
  projectController,
} from '../controllers/projectController.js'

import {
  protectAdmin,
} from '../middleware/authMiddleware.js'

import {
  validateRequest,
} from '../middleware/validateMiddleware.js'

import {
  adminProjectQuerySchema,
  projectIdParamsSchema,
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidator.js'

import {
  createProjectMediaRouter,
} from './projectMediaRoutes.js'

export function createAdminProjectRouter(
  controller = projectController,

  guard = protectAdmin,

  mediaRouter = createProjectMediaRouter()
) {
  const router = Router()

  // ======================================
  // PROTECT ALL ADMINISTRATIVE ROUTES
  // ======================================

  router.use(...guard)

  // ======================================
  // PROJECT MEDIA MANAGEMENT
  // ======================================

  router.use(
    '/:id/media',

    mediaRouter
  )

  // ======================================
  // LIST ADMINISTRATOR PROJECTS
  // ======================================

  router.get(
    '/',

    validateRequest({
      query: adminProjectQuerySchema,
    }),

    controller.getAdminProjects
  )

  // ======================================
  // GET INDIVIDUAL PROJECT
  // ======================================

  router.get(
    '/:id',

    validateRequest({
      params: projectIdParamsSchema,
    }),

    controller.getAdminProjectById
  )

  // ======================================
  // CREATE PROJECT
  // ======================================

  router.post(
    '/',

    validateRequest({
      body: createProjectSchema,
    }),

    controller.createProject
  )

  // ======================================
  // UPDATE PROJECT
  // ======================================

  router.patch(
    '/:id',

    validateRequest({
      params: projectIdParamsSchema,

      body: updateProjectSchema,
    }),

    controller.updateProject
  )

  // ======================================
  // PUBLISH PROJECT
  // ======================================

  router.patch(
    '/:id/publish',

    validateRequest({
      params: projectIdParamsSchema,
    }),

    controller.publishProject
  )

  // ======================================
  // ARCHIVE PROJECT
  // ======================================

  router.patch(
    '/:id/archive',

    validateRequest({
      params: projectIdParamsSchema,
    }),

    controller.archiveProject
  )

  // ======================================
  // RETURN PROJECT TO DRAFT
  // ======================================

  router.patch(
    '/:id/draft',

    validateRequest({
      params: projectIdParamsSchema,
    }),

    controller.draftProject
  )

  // ======================================
  // DELETE PROJECT
  // ======================================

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