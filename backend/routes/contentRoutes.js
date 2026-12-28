import { Router } from 'express'

import { protectAdmin } from '../middleware/authMiddleware.js'

import {
  validateRequest,
} from '../middleware/validateMiddleware.js'

import {
  idParamsSchema,
} from '../validators/contentValidator.js'

// ========================================
// PUBLIC CONTENT ROUTER
// ========================================

export function createPublicContentRouter({
  controller,
  querySchema,
}) {
  const router = Router()

  router.get(
    '/',
    validateRequest({
      query: querySchema,
    }),
    controller.getPublicRecords
  )

  return router
}

// ========================================
// ADMIN CONTENT ROUTER
// ========================================

export function createAdminContentRouter({
  controller,

  querySchema,

  createSchema,

  updateSchema,

  guard = protectAdmin,
}) {
  const router = Router()

  // Protect every administrative route.
  router.use(...guard)

  router.get(
    '/',
    validateRequest({
      query: querySchema,
    }),
    controller.getAdminRecords
  )

  router.get(
    '/:id',
    validateRequest({
      params: idParamsSchema,
    }),
    controller.getRecordById
  )

  router.post(
    '/',
    validateRequest({
      body: createSchema,
    }),
    controller.createRecord
  )

  router.patch(
    '/:id',
    validateRequest({
      params: idParamsSchema,
      body: updateSchema,
    }),
    controller.updateRecord
  )

  router.patch(
    '/:id/publish',
    validateRequest({
      params: idParamsSchema,
    }),
    controller.publishRecord
  )

  router.patch(
    '/:id/archive',
    validateRequest({
      params: idParamsSchema,
    }),
    controller.archiveRecord
  )

  router.patch(
    '/:id/draft',
    validateRequest({
      params: idParamsSchema,
    }),
    controller.draftRecord
  )

  router.delete(
    '/:id',
    validateRequest({
      params: idParamsSchema,
    }),
    controller.deleteRecord
  )

  return router
}