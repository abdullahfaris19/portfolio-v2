import api from './api'

import {
  validateImageSelection,
  validateAltText,
  isGalleryOrder,
} from '../utils/projectMedia'

const PROJECT_ID_PATTERN = /^[a-f0-9]{24}$/i

const CSRF_TOKEN_PATTERN = /^[a-f0-9]{64}$/i

function getMediaPath(projectId) {
  if (
    typeof projectId !== 'string' ||
    !PROJECT_ID_PATTERN.test(projectId)
  ) {
    throw new Error('Invalid project identifier.')
  }

  return `/admin/projects/${projectId}/media`
}

function extractMedia(response) {
  const media = response?.data?.data

  if (
    response?.data?.success !== true ||
    !media ||
    !Array.isArray(media.gallery) ||
    !Number.isInteger(media.revision) ||
    media.revision < 0
  ) {
    throw new Error('Invalid project media response.')
  }

  return media
}

export async function getProjectMedia(
  projectId,
  signal
) {
  const response = await api.get(
    getMediaPath(projectId),
    {
      withCredentials: true,
      signal,
    }
  )

  return extractMedia(response)
}

export async function uploadProjectImage({
  projectId,
  target,
  revision,
  csrfToken,
  file,
  alt = '',
  signal,
  onUploadProgress,
}) {
  const path = getMediaPath(projectId)

  if (!['cover', 'gallery'].includes(target)) {
    throw new Error('Invalid image destination.')
  }

  if (!Number.isInteger(revision) || revision < 0) {
    throw new Error('Invalid media revision.')
  }

  if (
    typeof csrfToken !== 'string' ||
    !CSRF_TOKEN_PATTERN.test(csrfToken)
  ) {
    throw new Error('Administrator session unavailable.')
  }

  const fileError = validateImageSelection([file])

  if (fileError) {
    throw new Error(fileError)
  }

  const altError = validateAltText(alt)

  if (altError) {
    throw new Error(altError)
  }

  const formData = new FormData()

  formData.append('image', file)

  formData.append('alt', alt.trim())

  const response = await api.post(
    `${path}/${target}`,
    formData,
    {
      params: {
        revision,
      },

      headers: {
        'Content-Type': null,
        'X-CSRF-Token': csrfToken,
      },

      withCredentials: true,

      timeout: 90000,

      adapter: 'xhr',

      signal,

      onUploadProgress,
    }
  )

  return extractMedia(response)
}

export function getMediaError(error) {
  if (error?.code === 'ERR_CANCELED') {
    return 'Upload cancellation requested. Refresh media before trying again.'
  }

  const status = error?.response?.status

  switch (status) {
    case 400:
      return 'The image or upload information is invalid.'

    case 401:
      return 'Your administrator session has expired.'

    case 403:
      return 'You are not authorized to upload this image.'

    case 404:
      return 'The project could not be found.'

    case 409:
      return 'The project has changed or cannot accept this upload. Refresh media.'

    case 413:
      return 'The selected image exceeds the upload size limit.'

    case 415:
      return 'This image format is not supported.'

    case 422:
      return 'The selected image could not be validated.'

    case 429:
      return 'Too many upload requests. Please wait before trying again.'

    case 502:
    case 503:
      return 'The image storage service is temporarily unavailable.'

    default:
      return 'The upload could not be confirmed. Refresh media before retrying.'
  }
}


function validateGalleryIndex(index) {
  if (!Number.isInteger(index) || index < 0) {
    throw new Error('Invalid gallery image index.')
  }
}

export async function modifyProjectMedia({
  projectId,
  revision,
  csrfToken,
  action,
  signal,
}) {
  const basePath = getMediaPath(projectId)

  if (!Number.isInteger(revision) || revision < 0) {
    throw new Error('Invalid media revision.')
  }

  if (
    typeof csrfToken !== 'string' ||
    !CSRF_TOKEN_PATTERN.test(csrfToken)
  ) {
    throw new Error('Administrator session unavailable.')
  }

  let url
  let method = 'patch'
  let data

  switch (action?.type) {
    case 'cover-from-gallery': {
      validateGalleryIndex(action.index)

      url = `${basePath}/cover/from-gallery`

      data = {
        index: action.index,
      }

      break
    }

    case 'cover-alt': {
      const error = validateAltText(action.alt)

      if (error) {
        throw new Error(error)
      }

      url = `${basePath}/cover/alt`

      data = {
        alt: action.alt.trim(),
      }

      break
    }

    case 'gallery-alt': {
      validateGalleryIndex(action.index)

      const error = validateAltText(action.alt)

      if (error) {
        throw new Error(error)
      }

      url = `${basePath}/gallery/${action.index}/alt`

      data = {
        alt: action.alt.trim(),
      }

      break
    }

    case 'gallery-order': {
      if (!isGalleryOrder(action.order)) {
        throw new Error('Invalid gallery image order.')
      }

      url = `${basePath}/gallery/order`

      data = {
        order: action.order,
      }

      break
    }

    case 'remove-cover': {
      url = `${basePath}/cover`

      method = 'delete'

      break
    }

    case 'remove-gallery': {
      validateGalleryIndex(action.index)

      url = `${basePath}/gallery/${action.index}`

      method = 'delete'

      break
    }

    default:
      throw new Error('Unsupported media operation.')
  }

  const response = await api.request({
    method,

    url,

    data,

    params: {
      revision,
    },

    headers: {
      'X-CSRF-Token': csrfToken,
    },

    withCredentials: true,

    timeout: 30000,

    signal,
  })

  return extractMedia(response)
}

export function getMediaMutationError(error) {
  const status = error?.response?.status

  if (error?.code === 'ERR_CANCELED') {
    return 'The request was cancelled. Refresh media to verify the saved state.'
  }

  switch (status) {
    case 400:
      return 'The media operation contains invalid information.'

    case 401:
      return 'Your administrator session has expired.'

    case 403:
      return 'You do not have permission to modify this media.'

    case 404:
      return 'The requested project or image could not be found.'

    case 409:
      return 'The project has changed. Refresh media before continuing.'

    case 429:
      return 'Too many requests. Please wait before trying again.'

    default:
      return 'The media update could not be confirmed. Refresh media before retrying.'
  }
}