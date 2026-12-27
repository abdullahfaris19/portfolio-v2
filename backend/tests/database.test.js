import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = ''

const {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
  pingDatabase,
} = await import('../config/database.js')

// ========================================
// DATABASE CONNECTION STATUS
// ========================================

test('Database starts disconnected', () => {
  const status = getDatabaseStatus()

  assert.equal(status.connected, false)
  assert.equal(status.status, 'disconnected')
})

// ========================================
// DATABASE PING
// ========================================

test('Disconnected database ping returns false', async () => {
  const result = await pingDatabase()

  assert.equal(result, false)
})

// ========================================
// MISSING CONNECTION STRING
// ========================================

test('Missing MongoDB URI rejects connection', async () => {
  await assert.rejects(
    connectDatabase(),
    {
      message: 'MONGODB_URI is not configured.',
    }
  )
})

// ========================================
// SAFE DISCONNECTION
// ========================================

test('Disconnecting an inactive database is safe', async () => {
  await assert.doesNotReject(
    disconnectDatabase()
  )

  assert.equal(
    getDatabaseStatus().connected,
    false
  )
})