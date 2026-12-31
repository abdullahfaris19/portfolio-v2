import app from './httpApp.js'

import { env } from './config/env.js'
import { getAuthConfig } from './config/auth.js'

import {
  connectDatabase,
  disconnectDatabase,
} from './config/database.js'

let server

let isShuttingDown = false

// ========================================
// START SERVER
// ========================================

async function startServer() {
  try {
    getAuthConfig()
    console.log('')
    console.log('Connecting to MongoDB Atlas...')

    await connectDatabase()

    if (isShuttingDown) {
      return
    }

    server = env.NODE_ENV === 'production'

  ? app.listen(
      env.PORT,
      '0.0.0.0'
    )

  : app.listen(env.PORT)

    server.once('listening', () => {
      console.log('')
      console.log('-----------------------------------')
      console.log('Portfolio V2.0 Backend')
      console.log('-----------------------------------')

      console.log(
        `Server: http://localhost:${env.PORT}`
      )

      console.log(
        `Environment: ${env.NODE_ENV}`
      )

      console.log(
        `Frontend: ${env.CLIENT_URL}`
      )

      console.log(
        `Database: ${env.MONGODB_DB_NAME}`
      )

      console.log('Database status: Connected')

      console.log(
        `Process ID: ${process.pid}`
      )

      console.log('-----------------------------------')
      console.log('')
    })

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(
          `Port ${env.PORT} is already in use.`
        )
      } else {
        console.error(
          'HTTP server error:',
          error.name
        )
      }

      void shutdown('Server error', 1)
    })
  } catch (error) {
    console.error(
      'Backend startup failed:',
      error.name
    )

    console.error(
      'Check MongoDB configuration, credentials and network access.'
    )

    await shutdown('Startup failure', 1)
  }
}

// ========================================
// CLOSE HTTP SERVER
// ========================================

function closeServer() {
  return new Promise((resolve, reject) => {
    if (!server || !server.listening) {
      resolve()
      return
    }

    server.close((error) => {
      if (error) {
        reject(error)
        return
      }

      resolve()
    })
  })
}

// ========================================
// GRACEFUL SHUTDOWN
// ========================================

async function shutdown(
  signal,
  exitCode = 0
) {
  if (isShuttingDown) {
    return
  }

  isShuttingDown = true

  console.log('')
  console.log(`${signal} received.`)
  console.log('Shutting down backend...')

  const timeout = setTimeout(() => {
    console.error(
      'Shutdown timeout exceeded.'
    )

    process.exit(1)
  }, 20000)

  timeout.unref()

  try {
    await closeServer()

    console.log('HTTP server closed.')

    await disconnectDatabase()

    console.log('MongoDB connection closed.')

    clearTimeout(timeout)

    console.log(
      'Backend shutdown completed.'
    )

    process.exit(exitCode)
  } catch (error) {
    clearTimeout(timeout)

    console.error(
  'Backend startup failed:',
  error.name
)

console.error(
  'Error details:',
  String(error.message).replace(
    /mongodb(?:\+srv)?:\/\/[^\s]+/gi,
    '[REDACTED CONNECTION STRING]'
  )
)

    process.exit(1)
  }
}

// ========================================
// PROCESS SIGNALS
// ========================================

process.on('SIGINT', () => {
  void shutdown('SIGINT')
})

process.on('SIGTERM', () => {
  void shutdown('SIGTERM')
})

process.on('unhandledRejection', (error) => {
  console.error(
    'Unhandled rejection:',
    error?.name || 'Unknown error'
  )

  void shutdown('Unhandled rejection', 1)
})

process.on('uncaughtException', (error) => {
  console.error(
    'Uncaught exception:',
    error.name
  )

  void shutdown('Uncaught exception', 1)
})

// ========================================
// INITIALIZE APPLICATION
// ========================================

void startServer()