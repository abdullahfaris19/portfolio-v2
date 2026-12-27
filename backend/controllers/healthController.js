import ApiResponse from '../utils/ApiResponse.js'

import { env } from '../config/env.js'

export function getHealth(req, res) {
  const timestamp = new Date().toISOString()

  const data = {
    status: 'healthy',

    service: 'Portfolio V2.0 API',

    version: '1.0.0',

    environment: env.NODE_ENV,

    uptime: Math.floor(process.uptime()),

    timestamp,
  }

  return res.status(200).json({
    ...new ApiResponse(
      200,
      data,
      'Portfolio V2.0 API is running'
    ),

    timestamp,
  })
}