import ApiResponse from '../utils/ApiResponse.js'

import asyncHandler from '../utils/asyncHandler.js'

import {
  projectMediaService,
} from '../services/projectMediaService.js'

export function createProjectMediaController(
  service = projectMediaService
) {
  function handle(
    status,
    message,
    operation
  ) {
    return asyncHandler(
      async (req, res) => {
        const data = await operation(
          req.validated,
          req.file
        )

        return res.status(status).json(
          new ApiResponse(
            status,
            data,
            message
          )
        )
      }
    )
  }

  return {
    getMedia: handle(
      200,
      'Project media retrieved successfully.',
      ({ params }) =>
        service.getMedia(params.id)
    ),

    uploadCover: handle(
      201,
      'Cover image uploaded successfully.',
      ({ params, query, body }, file) =>
        service.uploadImage(
          params.id,
          query.revision,
          'cover',
          file,
          body.alt
        )
    ),

    uploadGallery: handle(
      201,
      'Gallery image uploaded successfully.',
      ({ params, query, body }, file) =>
        service.uploadImage(
          params.id,
          query.revision,
          'gallery',
          file,
          body.alt
        )
    ),

    selectCover: handle(
      200,
      'Cover image selected successfully.',
      ({ params, query, body }) =>
        service.selectCover(
          params.id,
          query.revision,
          body.index
        )
    ),

    updateCoverAlt: handle(
      200,
      'Cover alternative text updated.',
      ({ params, query, body }) =>
        service.updateCoverAlt(
          params.id,
          query.revision,
          body.alt
        )
    ),

    updateGalleryAlt: handle(
      200,
      'Gallery alternative text updated.',
      ({ params, query, body }) =>
        service.updateGalleryAlt(
          params.id,
          query.revision,
          params.index,
          body.alt
        )
    ),

    reorderGallery: handle(
      200,
      'Gallery order updated successfully.',
      ({ params, query, body }) =>
        service.reorderGallery(
          params.id,
          query.revision,
          body.order
        )
    ),

    removeCover: handle(
      200,
      'Cover image removed successfully.',
      ({ params, query }) =>
        service.removeCover(
          params.id,
          query.revision
        )
    ),

    removeGalleryImage: handle(
      200,
      'Gallery image removed successfully.',
      ({ params, query }) =>
        service.removeGalleryImage(
          params.id,
          query.revision,
          params.index
        )
    ),
  }
}

export const projectMediaController =
  createProjectMediaController()