import { Router } from 'express'

import ApiResponse from '../utils/ApiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

import {
  protectAdmin,
} from '../middleware/authMiddleware.js'

import {
  getDashboardSummary,
} from '../services/dashboardService.js'

export function createDashboardRouter({
  guard = protectAdmin,
  loadSummary = getDashboardSummary,
} = {}) {
  const router = Router()

  // Reuse existing JWT authentication and authorization.
  router.get(
    '/',

    ...guard,

    asyncHandler(async (req, res) => {
      res.set('Cache-Control', 'no-store')

      const summary = await loadSummary()

      res.status(200).json(
        new ApiResponse(
          200,
          summary,
          'Dashboard summary retrieved successfully.'
        )
      )
    })
  )

  return router
}

export default createDashboardRouter()