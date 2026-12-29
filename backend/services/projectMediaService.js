import Project from '../models/Project.js'

import ApiError from '../utils/ApiError.js'

import {
  optimizeProjectImage,
} from './projectImageService.js'

import {
  uploadProjectImage,
} from './cloudinaryUploadService.js'

export const MAX_GALLERY_IMAGES = 20

// ========================================
// MEDIA SERIALIZATION
// ========================================

function plainMedia(media) {
  if (!media) return null

  const item = typeof media.toObject === 'function'
    ? media.toObject()
    : media

  return {
    url: item.url,

    publicId: item.publicId || '',

    alt: item.alt || '',

    ...(item.width != null
      ? { width: item.width }
      : {}),

    ...(item.height != null
      ? { height: item.height }
      : {}),

    ...(item.format
      ? { format: item.format }
      : {}),
  }
}

function snapshot(project) {
  return {
    projectId: String(project._id),

    publicationStatus: project.publicationStatus,

    revision: project.__v ?? 0,

    coverImage: plainMedia(project.coverImage),

    gallery: Array.from(
      project.gallery || [],
      plainMedia
    ),

    limits: {
      maxGalleryImages: MAX_GALLERY_IMAGES,
    },
  }
}

// ========================================
// SERVICE FACTORY
// ========================================

export function createProjectMediaService({
  Model = Project,

  optimize = optimizeProjectImage,

  upload = uploadProjectImage,
} = {}) {

  // ======================================
  // PROJECT LOOKUP
  // ======================================

  async function findProject(id) {
    const project = await Model.findById(id)

    if (!project) {
      throw new ApiError(
        404,
        'Project not found.'
      )
    }

    return project
  }

  // ======================================
  // EDITABILITY AND REVISION CHECK
  // ======================================

  async function findEditableProject(
    id,
    revision
  ) {
    const project = await findProject(id)

    if (
      project.publicationStatus === 'archived'
    ) {
      throw new ApiError(
        409,
        'Return the archived project to draft before managing media.'
      )
    }

    if (
      (project.__v ?? 0) !== revision
    ) {
      throw new ApiError(
        409,
        'Project media changed. Reload and try again.'
      )
    }

    return project
  }

  // ======================================
  // SAVE WITH CONCURRENCY PROTECTION
  // ======================================

  async function saveProject(project) {
    try {
      await project.save()

      return snapshot(project)

    } catch (error) {
      if (
        error.name === 'VersionError' ||
        error.name === 'DocumentNotFoundError'
      ) {
        throw new ApiError(
          409,
          'Project changed. Reload its media and try again.'
        )
      }

      if (error.name === 'ValidationError') {
        throw new ApiError(
          400,
          'The supplied project media is invalid.'
        )
      }

      throw new ApiError(
        500,
        'Unable to save project media.'
      )
    }
  }

  // ======================================
  // READ MEDIA
  // ======================================

  async function getMedia(id) {
    const project = await findProject(id)

    return snapshot(project)
  }

  // ======================================
  // IMAGE UPLOAD
  // ======================================

  async function uploadImage(
    id,
    revision,
    target,
    file,
    alt
  ) {
    if (
      !['cover', 'gallery'].includes(target)
    ) {
      throw new ApiError(
        400,
        'Invalid media target.'
      )
    }

    const project = await findEditableProject(
      id,
      revision
    )

    if (
      target === 'gallery' &&
      project.gallery.length >= MAX_GALLERY_IMAGES
    ) {
      throw new ApiError(
        409,
        'Maximum 20 gallery images allowed.'
      )
    }

    const image = await optimize(file)

    const asset = await upload({
      projectId: String(project._id),

      image,

      alt,
    })

    try {
      if (target === 'cover') {
        project.coverImage = asset

      } else {
        project.gallery.push(asset)
      }

      return await saveProject(project)

    } catch (error) {
      // An upload might have succeeded before
      // a database save failed.
      //
      // Keep the cloud asset rather than risking
      // deleting an image referenced by a record.

      console.warn(
        '[project-media] Check unused cloud asset:',
        asset.publicId
      )

      throw error
    }
  }

  // ======================================
  // GALLERY ITEM LOOKUP
  // ======================================

  function getGalleryItem(project, index) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= project.gallery.length
    ) {
      throw new ApiError(
        404,
        'Gallery image not found.'
      )
    }

    return project.gallery[index]
  }

  // ======================================
  // USE GALLERY IMAGE AS COVER
  // ======================================

  async function selectCover(
    id,
    revision,
    index
  ) {
    const project = await findEditableProject(
      id,
      revision
    )

    const item = getGalleryItem(
      project,
      index
    )

    project.coverImage = plainMedia(item)

    return saveProject(project)
  }

  // ======================================
  // UPDATE COVER ALTERNATIVE TEXT
  // ======================================

  async function updateCoverAlt(
    id,
    revision,
    alt
  ) {
    const project = await findEditableProject(
      id,
      revision
    )

    if (!project.coverImage) {
      throw new ApiError(
        404,
        'Cover image not found.'
      )
    }

    project.coverImage.alt = alt

    return saveProject(project)
  }

  // ======================================
  // UPDATE GALLERY ALTERNATIVE TEXT
  // ======================================

  async function updateGalleryAlt(
    id,
    revision,
    index,
    alt
  ) {
    const project = await findEditableProject(
      id,
      revision
    )

    const item = getGalleryItem(
      project,
      index
    )

    item.alt = alt

    return saveProject(project)
  }

  // ======================================
  // REORDER GALLERY
  // ======================================

  async function reorderGallery(
    id,
    revision,
    order
  ) {
    const project = await findEditableProject(
      id,
      revision
    )

    const length = project.gallery.length

    const validOrder =
      Array.isArray(order) &&
      order.length === length &&
      new Set(order).size === length &&
      order.every(index =>
        Number.isInteger(index) &&
        index >= 0 &&
        index < length
      )

    if (!validOrder) {
      throw new ApiError(
        400,
        'Provide every current gallery index exactly once.'
      )
    }

    project.gallery = order.map(index =>
      plainMedia(project.gallery[index])
    )

    return saveProject(project)
  }

  // ======================================
  // REMOVE COVER REFERENCE
  // ======================================

  async function removeCover(
    id,
    revision
  ) {
    const project = await findEditableProject(
      id,
      revision
    )

    if (!project.coverImage) {
      throw new ApiError(
        404,
        'Cover image not found.'
      )
    }

    project.coverImage = undefined

    return saveProject(project)
  }

  // ======================================
  // REMOVE GALLERY REFERENCE
  // ======================================

  async function removeGalleryImage(
    id,
    revision,
    index
  ) {
    const project = await findEditableProject(
      id,
      revision
    )

    getGalleryItem(project, index)

    project.gallery.splice(index, 1)

    return saveProject(project)
  }

  return {
    getMedia,
    uploadImage,
    selectCover,
    updateCoverAlt,
    updateGalleryAlt,
    reorderGallery,
    removeCover,
    removeGalleryImage,
  }
}

export const projectMediaService =
  createProjectMediaService()