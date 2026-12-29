import { Router } from 'express'

import {
  projectMediaController,
} from '../controllers/projectMediaController.js'

import {
  validateRequest,
} from '../middleware/validateMiddleware.js'

import {
  createMediaUploadLimiter,
  limitConcurrentUploads,
  receiveProjectImage,
} from '../middleware/mediaUploadMiddleware.js'

import {
  mediaProjectParamsSchema,
  mediaIndexParamsSchema,
  mediaRevisionQuerySchema,
  mediaUploadBodySchema,
  mediaCoverSelectionSchema,
  mediaAltSchema,
  mediaOrderSchema,
} from '../validators/projectMediaValidator.js'

export function createProjectMediaRouter({
  controller = projectMediaController,

  uploadLimiter = createMediaUploadLimiter(),
} = {}) {

  // The parent route supplies the project ID.

  const router = Router({
    mergeParams: true,
  })

  const mutationSchemas = {
    params: mediaProjectParamsSchema,

    query: mediaRevisionQuerySchema,
  }

  const indexMutationSchemas = {
    params: mediaIndexParamsSchema,

    query: mediaRevisionQuerySchema,
  }

  // Authentication and CSRF validation are
  // inherited from adminProjectRoutes.

  const uploadMiddleware = [
    validateRequest(mutationSchemas),

    uploadLimiter,

    limitConcurrentUploads,

    receiveProjectImage,

    validateRequest({
      ...mutationSchemas,

      body: mediaUploadBodySchema,
    }),
  ]

  // ======================================
  // GET MEDIA
  // ======================================

  router.get(
    '/',
    validateRequest({
      params: mediaProjectParamsSchema,
    }),
    controller.getMedia
  )

  // ======================================
  // UPLOAD COVER
  // ======================================

  router.post(
    '/cover',

    ...uploadMiddleware,

    controller.uploadCover
  )

  // ======================================
  // UPLOAD GALLERY IMAGE
  // ======================================

  router.post(
    '/gallery',

    ...uploadMiddleware,

    controller.uploadGallery
  )

  // ======================================
  // SELECT GALLERY IMAGE AS COVER
  // ======================================

  router.patch(
    '/cover/from-gallery',

    validateRequest({
      ...mutationSchemas,

      body: mediaCoverSelectionSchema,
    }),

    controller.selectCover
  )

  // ======================================
  // UPDATE COVER ALT TEXT
  // ======================================

  router.patch(
    '/cover/alt',

    validateRequest({
      ...mutationSchemas,

      body: mediaAltSchema,
    }),

    controller.updateCoverAlt
  )

  // ======================================
  // REORDER GALLERY
  // ======================================

  router.patch(
    '/gallery/order',

    validateRequest({
      ...mutationSchemas,

      body: mediaOrderSchema,
    }),

    controller.reorderGallery
  )

  // ======================================
  // UPDATE GALLERY ALT TEXT
  // ======================================

  router.patch(
    '/gallery/:index/alt',

    validateRequest({
      ...indexMutationSchemas,

      body: mediaAltSchema,
    }),

    controller.updateGalleryAlt
  )

  // ======================================
  // REMOVE COVER
  // ======================================

  router.delete(
    '/cover',

    validateRequest(mutationSchemas),

    controller.removeCover
  )

  // ======================================
  // REMOVE GALLERY IMAGE
  // ======================================

  router.delete(
    '/gallery/:index',

    validateRequest(indexMutationSchemas),

    controller.removeGalleryImage
  )

  return router
}