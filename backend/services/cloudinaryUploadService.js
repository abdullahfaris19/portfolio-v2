import { randomUUID } from 'node:crypto'

import { getCloudinary } from '../config/cloudinary.js'

import ApiError from '../utils/ApiError.js'

// ========================================
// GENERATE SERVER-CONTROLLED ASSET ID
// ========================================

function createPublicId(projectId) {
  if (
    typeof projectId !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(projectId)
  ) {
    throw new ApiError(
      400,
      'Invalid project ID.'
    )
  }

  return [
    'portfolio-v2',
    'projects',
    projectId.toLowerCase(),
    randomUUID(),
  ].join('/')
}

// ========================================
// SECURE CLOUDINARY UPLOAD
// ========================================

export async function uploadProjectImage({
  projectId,
  image,
  alt = '',
}) {
  const cloudinary = getCloudinary()

  const publicId = createPublicId(projectId)

  let result

  try {
    result = await new Promise(
      (resolve, reject) => {
        const stream =
          cloudinary.uploader.upload_stream(
            {
              resource_type: 'image',

              type: 'upload',

              public_id: publicId,

              overwrite: false,

              format: 'webp',

              timeout: 30000,
            },

            (error, response) => {
              if (error) {
                reject(error)
                return
              }

              resolve(response)
            }
          )

        stream.once('error', reject)

        stream.end(image.buffer)
      }
    )

  } catch {
    // Do not expose Cloudinary credentials or
    // internal SDK response details.

    throw new ApiError(
      502,
      'Cloud image upload failed. Please try again.'
    )
  }

  // ======================================
  // VALIDATE CLOUDINARY RESPONSE
  // ======================================

  let secureUrl

  try {
    secureUrl = new URL(result?.secure_url)

  } catch {
    throw new ApiError(
      502,
      'Invalid cloud storage response.'
    )
  }

  if (
    secureUrl.protocol !== 'https:' ||
    secureUrl.username ||
    secureUrl.password ||
    result.public_id !== publicId ||
    result.format !== 'webp'
  ) {
    throw new ApiError(
      502,
      'Invalid cloud storage response.'
    )
  }

  // Return fields supported by your
  // existing embedded media schema.

  return {
    url: secureUrl.href,

    publicId: result.public_id,

    alt: alt.trim(),

    width: image.width,

    height: image.height,

    format: 'webp',
  }
}