import { Router } from 'express'

import ApiResponse from '../utils/ApiResponse.js'

import healthRoutes from './healthRoutes.js'
import projectRoutes from './projectRoutes.js'
import adminProjectRoutes from './adminProjectRoutes.js'

const router = Router()

// ========================================
// API INFORMATION
// ========================================

router.get('/', (req, res) => {
  const data = {
    name: 'Portfolio V2.0 API',

    version: '1.0.0',

    endpoints: {
      health: '/api/health',

      readiness: '/api/health/ready',

      projects: '/api/projects',

      featuredProjects: '/api/projects/featured',
    },
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      data,
      'Welcome to Portfolio V2.0 API'
    )
  )
})

// ========================================
// PUBLIC ROUTES
// ========================================

router.use('/health', healthRoutes)

router.use('/projects', projectRoutes)

// ========================================
// ADMINISTRATIVE ROUTES
// ========================================

router.use('/admin/projects', adminProjectRoutes)

export default router