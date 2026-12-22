
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  })
}

export const errorHandler = (err, req, res, next) => {
  console.error(err)

  if (res.headersSent) {
    return next(err)
  }

  const candidate = err.statusCode || err.status || 500

  const statusCode =
    Number.isInteger(candidate) &&
    candidate >= 400 &&
    candidate <= 599
      ? candidate
      : 500

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 &&
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Something went wrong',
  })
}
