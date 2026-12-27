import mongoose from 'mongoose'

import {
  env,
  isTest,
} from './env.js'

// Prevent database operations from waiting
// indefinitely when disconnected.
mongoose.set('bufferCommands', false)

const connectionStates = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
  99: 'uninitialized',
}

let connectionPromise = null

// ========================================
// CONNECTION EVENTS
// ========================================

mongoose.connection.on('connected', () => {
  if (!isTest) {
    console.log('MongoDB connected successfully.')
  }
})

mongoose.connection.on('disconnected', () => {
  if (!isTest) {
    console.warn('MongoDB disconnected.')
  }
})

mongoose.connection.on('reconnected', () => {
  if (!isTest) {
    console.log('MongoDB connection restored.')
  }
})

mongoose.connection.on('error', (error) => {
  if (!isTest) {
    console.error(
      'MongoDB connection error:',
      error.name
    )
  }
})

// ========================================
// CONNECT DATABASE
// ========================================

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (connectionPromise) {
    return connectionPromise
  }

  if (!env.MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not configured.'
    )
  }

  connectionPromise = (async () => {
    try {
      await mongoose.connect(
        env.MONGODB_URI,
        {
          dbName: env.MONGODB_DB_NAME,

          maxPoolSize:
            env.MONGODB_MAX_POOL_SIZE,

          serverSelectionTimeoutMS:
            env.MONGODB_SERVER_SELECTION_TIMEOUT_MS,

          autoIndex:
            env.NODE_ENV !== 'production',
        }
      )

      if (!isTest) {
        console.log(
          `Database: ${mongoose.connection.name}`
        )
      }

      return mongoose.connection
    } finally {
      connectionPromise = null
    }
  })()

  return connectionPromise
}

// ========================================
// DISCONNECT DATABASE
// ========================================

export async function disconnectDatabase() {
  if (connectionPromise) {
    try {
      await connectionPromise
    } catch {
      // Connection failed; continue cleanup.
    }
  }

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}

// ========================================
// DATABASE STATUS
// ========================================

export function getDatabaseStatus() {
  const readyState =
    mongoose.connection.readyState

  return {
    connected: readyState === 1,

    status:
      connectionStates[readyState] ||
      'unknown',
  }
}

// ========================================
// DATABASE PING
// ========================================

export async function pingDatabase() {
  if (
    mongoose.connection.readyState !== 1 ||
    !mongoose.connection.db
  ) {
    return false
  }

  try {
    await mongoose.connection.db
      .admin()
      .command(
        { ping: 1 },
        { timeoutMS: 3000 }
      )

    return true
  } catch {
    return false
  }
}