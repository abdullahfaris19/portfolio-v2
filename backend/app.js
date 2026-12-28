import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'


import {
  env,
  isDevelopment,
} from './config/env.js'



import apiRoutes from './routes/index.js'

import {
  apiLimiter,
} from './middleware/rateLimitMiddleware.js'

import {
  notFound,
  errorHandler,
} from './middleware/errorMiddleware.js'

import ApiError from './utils/ApiError.js'

const app = express()

// ========================================
// APPLICATION SETTINGS
// ========================================

app.disable('x-powered-by')

// ========================================
// SECURITY HEADERS
// ========================================

app.use(helmet())

// ========================================
// CORS CONFIGURATION
// ========================================

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without a browser Origin,
      // such as PowerShell and server-side clients.
      if (!origin || origin === env.CLIENT_URL) {
        return callback(null, true)
      }

      return callback(
        new ApiError(
          403,
          'Origin is not allowed by CORS.'
        )
      )
    },

    credentials: true,

    methods: [
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-CSRF-Token',
    ],
  })
)

// ========================================
// DEVELOPMENT LOGGING
// ========================================

if (isDevelopment) {
  app.use(morgan('dev'))
}

// ========================================
// API RATE LIMITING
// ========================================

app.use('/api', apiLimiter)

// ========================================
// REQUEST BODY PARSING
// ========================================

app.use(
  express.json({
    limit: '1mb',
  })
)

app.use(
  express.urlencoded({
    extended: true,
    limit: '1mb',
  })
)

app.use(cookieParser())

// ========================================
// ROOT ENDPOINT
// ========================================

app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,

    message:
      'Welcome to Portfolio V2.0 Backend',

    version: '1.0.0',
  })
})

// ========================================
// API ROUTES
// ========================================

app.use('/api', apiRoutes)

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFound)

app.use(errorHandler)

export default app