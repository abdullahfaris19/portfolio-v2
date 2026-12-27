import app from './app.js'

import { env } from './config/env.js'

let server

let isShuttingDown = false

function startServer() {
  server = app.listen(env.PORT, () => {
    console.log('')
    console.log('-----------------------------------')
    console.log('Portfolio V2.0 Backend')
    console.log('-----------------------------------')
    console.log(`Server: http://localhost:${env.PORT}`)
    console.log(`Environment: ${env.NODE_ENV}`)
    console.log(`Frontend: ${env.CLIENT_URL}`)
    console.log(`Process ID: ${process.pid}`)
    console.log('-----------------------------------')
    console.log('')
  })

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Port ${env.PORT} is already in use.`
      )
    } else {
      console.error('Server error:', error)
    }

    process.exit(1)
  })
}

function shutdown(signal, exitCode = 0) {
  if (isShuttingDown) {
    return
  }

  isShuttingDown = true

  console.log('')
  console.log(`${signal} received.`)
  console.log('Shutting down server...')

  if (!server) {
    process.exit(exitCode)
    return
  }

  const timeout = setTimeout(() => {
    console.error('Shutdown timeout exceeded.')

    process.exit(1)
  }, 10000)

  timeout.unref()

  server.close((error) => {
    clearTimeout(timeout)

    if (error) {
      console.error('Shutdown error:', error)

      process.exit(1)
      return
    }

    console.log('Server closed successfully.')

    process.exit(exitCode)
  })
}

process.on('SIGINT', () => {
  shutdown('SIGINT')
})

process.on('SIGTERM', () => {
  shutdown('SIGTERM')
})

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error)

  shutdown('Unhandled rejection', 1)
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error)

  shutdown('Uncaught exception', 1)
})

startServer()