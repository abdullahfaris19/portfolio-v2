import ApiResponse from '../utils/ApiResponse.js'

import { env } from '../config/env.js'

import {
  getDatabaseStatus,
  pingDatabase,
} from '../config/database.js'

// ========================================
// APPLICATION HEALTH
// ========================================

export function getHealth(req, res) {
  const timestamp =
    new Date().toISOString()

  const database =
    getDatabaseStatus()

  const data = {
    status: 'healthy',

    service: 'Portfolio V2.0 API',

    version: '1.0.0',

    environment: env.NODE_ENV,

    uptime: Math.floor(
      process.uptime()
    ),

    database,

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

// ========================================
// DATABASE READINESS
// ========================================

export async function getReadiness(req, res) {
  const database =
    getDatabaseStatus()

  const reachable =
    await pingDatabase()

  const ready =
    database.connected && reachable

  const statusCode =
    ready ? 200 : 503

  return res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        status:
          ready ? 'ready' : 'unavailable',

        database: {
          ...database,
          reachable,
        },

        timestamp:
          new Date().toISOString(),
      },

      ready
        ? 'Portfolio API is ready'
        : 'Database is currently unavailable'
    )
  )
}