import {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
  pingDatabase,
} from '../config/database.js'

import { env } from '../config/env.js'

async function checkDatabase() {
  const startTime = performance.now()

  try {
    console.log('')
    console.log('Checking MongoDB connection...')
    console.log('')

    await connectDatabase()

    const reachable = await pingDatabase()

    if (!reachable) {
      throw new Error('Database ping failed.')
    }

    const status = getDatabaseStatus()

    const duration = Math.round(
      performance.now() - startTime
    )

    console.log('-----------------------------------')
    console.log('Database Connection Report')
    console.log('-----------------------------------')

    console.log(
      `Database: ${env.MONGODB_DB_NAME}`
    )

    console.log(
      `Environment: ${env.NODE_ENV}`
    )

    console.log(
      `Connected: ${status.connected}`
    )

    console.log(
      `Status: ${status.status}`
    )

    console.log(
      `Reachable: ${reachable}`
    )

    console.log(
      `Connection and ping time: ${duration}ms`
    )

    console.log('Result: PASSED')
    console.log('-----------------------------------')

  } catch (error) {
    console.error('Database check failed.')
    console.error('Error type:', error.name)

    process.exitCode = 1

  } finally {
    try {
      await disconnectDatabase()
    } catch (error) {
      console.error(
        'Database cleanup failed:',
        error.name
      )

      process.exitCode = 1
    }
  }
}

await checkDatabase()