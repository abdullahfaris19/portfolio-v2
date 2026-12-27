import ApiError from '../utils/ApiError.js'

import {
  isDevelopment,
  isTest,
} from '../config/env.js'

export function notFound(req, res, next) {
  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.path}`
    )
  )
}

export function errorHandler(
  error,
  req,
  res,
  next
) {
  if (res.headersSent) {
    return next(error)
  }

  let statusCode =
    error.statusCode ||
    error.status ||
    500

  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500
  }

  let message =
    error.message ||
    'Internal server error.'

  let errors =
    Array.isArray(error.errors)
      ? error.errors
      : []

  // Invalid JSON request body
  if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Invalid JSON request body.'
    errors = []
  }

  // Request body exceeds configured limit
  if (error.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request body is too large.'
    errors = []
  }

  if (statusCode >= 500) {
    if (!isTest) {
      console.error(
        `[${req.method}] ${req.path}`,
        error
      )
    }

    if (!isDevelopment) {
      message = 'Internal server error.'
      errors = []
    }
  }

  const response = {
    success: false,
    statusCode,
    message,
    errors,
  }

  if (isDevelopment) {
    response.stack = error.stack
  }

  return res.status(statusCode).json(response)
}