
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import morgan from 'morgan'

import healthRoutes from './routes/healthRoutes.js'

import {
  notFound,
  errorHandler,
} from './middleware/errorMiddleware.js'

dotenv.config()

const app = express()

const PORT = process.env.PORT || 5000

const CLIENT_URL =
  process.env.CLIENT_URL || 'http://localhost:5173'

// Security headers
app.use(helmet())

// Frontend communication
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
)

// Parse JSON requests
app.use(express.json({ limit: '1mb' }))

app.use(express.urlencoded({
  extended: true,
  limit: '1mb',
}))

// Development logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
}

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Portfolio V2.0 Backend',
    version: '1.0.0',
  })
})

// API routes
app.use('/api/health', healthRoutes)

// Error handling
app.use(notFound)
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  console.log('-----------------------------------')
  console.log('Portfolio V2.0 Backend')
  console.log(`Server: http://localhost:${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV}`)
  console.log(`Frontend: ${CLIENT_URL}`)
  console.log('-----------------------------------')
})
