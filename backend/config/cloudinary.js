import { v2 as cloudinary } from 'cloudinary'

import ApiError from '../utils/ApiError.js'

// ========================================
// CLOUDINARY ENVIRONMENT CONFIGURATION
// ========================================

function readCloudinaryConfig() {
  return {
    cloud_name:
      process.env.CLOUDINARY_CLOUD_NAME?.trim() || '',

    api_key:
      process.env.CLOUDINARY_API_KEY?.trim() || '',

    api_secret:
      process.env.CLOUDINARY_API_SECRET?.trim() || '',
  }
}

// ========================================
// CONFIGURATION STATUS
// ========================================

export function isCloudinaryConfigured() {
  const config = readCloudinaryConfig()

  return Object.values(config).every(
    value => value.length > 0
  )
}

// ========================================
// CLOUDINARY CLIENT
// ========================================

export function getCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Image storage is not configured.'
    )
  }

  cloudinary.config({
    ...readCloudinaryConfig(),
    secure: true,
  })

  return cloudinary
}