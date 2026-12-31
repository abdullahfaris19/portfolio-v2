import multer from 'multer'
import { rateLimit } from 'express-rate-limit'

import ApiError from '../utils/ApiError.js'

import {
  MAX_IMAGE_BYTES,
  ALLOWED_IMAGE_TYPES,
} from '../services/projectImageService.js'

// ========================================
// MULTIPART UPLOAD CONFIGURATION
// ========================================

const uploader = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
    fields: 1,
    parts: 3,
    fieldSize: 1024,
    fieldNameSize: 32,
  },

  fileFilter(_req, file, callback) {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return callback(
        new ApiError(
          415,
          'Only JPEG, PNG and WebP images are supported.'
        )
      )
    }

    callback(null, true)
  },
}).single('image')

// ========================================
// MULTIPART REQUEST VALIDATION
// ========================================

export function receiveProjectImage(
  req,
  res,
  next
) {
  if (!req.is('multipart/form-data')) {
    return next(
      new ApiError(
        415,
        'A multipart image upload is required.'
      )
    )
  }

  uploader(req, res, error => {
    if (error instanceof ApiError) {
      return next(error)
    }

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(
          new ApiError(
            413,
            'Image exceeds the 4 MiB upload limit.'
          )
        )
      }

      return next(
        new ApiError(
          400,
          'Invalid multipart upload or too many files.'
        )
      )
    }

    if (error) {
      return next(
        new ApiError(
          400,
          'Unable to process multipart upload.'
        )
      )
    }

    if (!req.file) {
      return next(
        new ApiError(
          400,
          'An image file is required.'
        )
      )
    }

    next()
  })
}

// ========================================
// DEDICATED IMAGE UPLOAD RATE LIMIT
// ========================================

export function createMediaUploadLimiter(
  limit = 12
) {
  return rateLimit({
    windowMs: 60 * 1000,

    limit,

    standardHeaders: 'draft-7',

    legacyHeaders: false,

    handler(_req, _res, next) {
      next(
        new ApiError(
          429,
          'Too many image uploads. Please wait one minute.'
        )
      )
    },
  })
}

// ========================================
// CONCURRENT UPLOAD LIMIT
// ========================================

const MAX_ACTIVE_UPLOADS = 2

let activeUploads = 0

export function limitConcurrentUploads(
  req,
  res,
  next
) {
  if (activeUploads >= MAX_ACTIVE_UPLOADS) {
    return next(
      new ApiError(
        429,
        'Image processing is busy. Please try again shortly.'
      )
    )
  }

  activeUploads += 1

  let released = false

  function release() {
    if (released) return

    released = true

    activeUploads -= 1

    res.removeListener('finish', release)
    res.removeListener('close', release)
  }

  res.once('finish', release)

  res.once('close', release)

  next()
}