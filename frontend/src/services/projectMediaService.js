import api from './api'

import {
  validateImageSelection,
  validateAltText,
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