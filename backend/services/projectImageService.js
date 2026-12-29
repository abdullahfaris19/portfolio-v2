import sharp from 'sharp'

import ApiError from '../utils/ApiError.js'

// ========================================
// IMAGE LIMITS
// ========================================

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export const MAX_INPUT_PIXELS = 24_000_000

export const MAX_INPUT_DIMENSION = 8000

export const MAX_OUTPUT_DIMENSION = 1920

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

const MIME_TYPES = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

// ========================================
// IMAGE SIGNATURE DETECTION
// ========================================

export function detectImageFormat(buffer) {
  if (
    !Buffer.isBuffer(buffer) ||
    buffer.length < 12
  ) {
    return null
  }

  // JPEG signature

  if (
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'jpeg'
  }

  // PNG signature

  const pngSignature = Buffer.from([
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
  ])

  if (
    buffer.subarray(0, 8).equals(pngSignature)
  ) {
    return 'png'
  }

  // WebP signature

  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp'
  }

  return null
}

// ========================================
// BASIC FILE VALIDATION
// ========================================

export function validateImageFile(file) {
  if (
    !file ||
    !Buffer.isBuffer(file.buffer) ||
    file.buffer.length === 0
  ) {
    throw new ApiError(
      400,
      'An image file is required.'
    )
  }

  if (
    file.buffer.length > MAX_IMAGE_BYTES
  ) {
    throw new ApiError(
      413,
      'Image exceeds the 5 MB upload limit.'
    )
  }

  if (
    !ALLOWED_IMAGE_TYPES.has(file.mimetype)
  ) {
    throw new ApiError(
      415,
      'Only JPEG, PNG and WebP images are supported.'
    )
  }

  const format = detectImageFormat(
    file.buffer
  )

  if (!format) {
    throw new ApiError(
      415,
      'The uploaded file is not a supported image.'
    )
  }

  if (
    MIME_TYPES[format] !== file.mimetype
  ) {
    throw new ApiError(
      415,
      'Image content does not match its declared file type.'
    )
  }

  return format
}

// ========================================
// VALIDATE AND OPTIMIZE IMAGE
// ========================================

export async function optimizeProjectImage(file) {
  const detectedFormat = validateImageFile(file)

  try {
    const image = sharp(
      file.buffer,
      {
        limitInputPixels: MAX_INPUT_PIXELS,

        failOn: 'warning',

        autoOrient: true,

        animated: false,
      }
    )

    const metadata = await image.metadata()

    if (metadata.format !== detectedFormat) {
      throw new ApiError(
        415,
        'Invalid or inconsistent image format.'
      )
    }

    if (
      !metadata.width ||
      !metadata.height
    ) {
      throw new ApiError(
        400,
        'Unable to determine image dimensions.'
      )
    }

    if (
      metadata.width > MAX_INPUT_DIMENSION ||
      metadata.height > MAX_INPUT_DIMENSION ||
      metadata.width * metadata.height >
        MAX_INPUT_PIXELS
    ) {
      throw new ApiError(
        413,
        'Image dimensions exceed the permitted limits.'
      )
    }

    if ((metadata.pages || 1) > 1) {
      throw new ApiError(
        415,
        'Animated images are not supported.'
      )
    }

    const { data, info } = await image
      .resize({
        width: MAX_OUTPUT_DIMENSION,
        height: MAX_OUTPUT_DIMENSION,

        fit: 'inside',

        withoutEnlargement: true,
      })
      .webp({
        quality: 85,
        effort: 4,
      })
      .toBuffer({
        resolveWithObject: true,
      })

    if (
      !data.length ||
      data.length > MAX_IMAGE_BYTES
    ) {
      throw new ApiError(
        413,
        'The optimized image exceeds the permitted size.'
      )
    }

    return {
      buffer: data,

      format: 'webp',

      mimeType: 'image/webp',

      width: info.width,

      height: info.height,

      originalBytes: file.buffer.length,

      optimizedBytes: data.length,
    }

  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }

    // Do not expose internal image decoder errors.

    throw new ApiError(
      400,
      'The image is damaged, invalid or cannot be processed.'
    )
  }
}