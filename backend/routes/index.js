import { Router } from 'express'

import ApiResponse from '../utils/ApiResponse.js'

import healthRoutes from './healthRoutes.js'
import projectRoutes from './projectRoutes.js'
import adminProjectRoutes from './adminProjectRoutes.js'
import authRoutes from './authRoutes.js'
import dashboardRoutes from './dashboardRoutes.js'

import {
  skillRoutes,
  adminSkillRoutes,
} from './skillRoutes.js'

import {
  experienceRoutes,
  adminExperienceRoutes,
} from './experienceRoutes.js'

import {
  educationRoutes,
  adminEducationRoutes,
} from './educationRoutes.js'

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

      featuredProjects:
        '/api/projects/featured',

      skills: '/api/skills',

      groupedSkills:
        '/api/skills/grouped',

      experiences:
        '/api/experiences',

      educations:
        '/api/educations',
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

router.use('/skills', skillRoutes)

router.use('/experiences', experienceRoutes)

router.use('/educations', educationRoutes)

router.use('/auth', authRoutes)

// ========================================
// ADMINISTRATIVE ROUTES
// ========================================

router.use(
  '/admin/projects',
  adminProjectRoutes
)

router.use(
  '/admin/skills',
  adminSkillRoutes
)

router.use(
  '/admin/experiences',
  adminExperienceRoutes
)

router.use(
  '/admin/educations',
  adminEducationRoutes
)


router.use(
  '/admin/dashboard',
  dashboardRoutes
)
export default router