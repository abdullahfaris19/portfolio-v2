import ApiError from '../utils/ApiError.js'

export function validateRequest(schemas) {
  return function validationMiddleware(req, res, next) {
    const validated = {}
    const errors = []

    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[source])

      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: [
              source,
              ...issue.path.map(String),
            ].join('.'),

            message: issue.message,
          })
        }
      } else {
        validated[source] = result.data
      }
    }

    if (errors.length > 0) {
      return next(
        new ApiError(
          400,
          'Request validation failed.',
          errors
        )
      )
    }

    req.validated = validated

    next()
  }
}