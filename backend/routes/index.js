import { Router } from 'express'

import healthRoutes from './healthRoutes.js'

import ApiResponse from '../utils/ApiResponse.js'

const router = Router()

router.get('/', (req, res) => {
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        name: 'Portfolio V2.0 API',

        version: '1.0.0',

        endpoints: {
  health: '/api/health',

  readiness: '/api/health/ready',
},
      },
      'Welcome to Portfolio V2.0 API'
    )
  )
})

router.use('/health', healthRoutes)

export default router