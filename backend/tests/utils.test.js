import { test } from 'node:test'

import assert from 'node:assert/strict'

import ApiError from '../utils/ApiError.js'

import ApiResponse from '../utils/ApiResponse.js'

import asyncHandler from '../utils/asyncHandler.js'

// ========================================
// API ERROR
// ========================================

test('ApiError stores status and message', () => {
  const error = new ApiError(
    404,
    'Project not found.'
  )

  assert.ok(error instanceof Error)

  assert.equal(error.name, 'ApiError')

  assert.equal(error.statusCode, 404)

  assert.equal(error.success, false)

  assert.equal(
    error.message,
    'Project not found.'
  )

  assert.equal(error.isOperational, true)
})

test('ApiError stores validation errors', () => {
  const errors = [
    {
      field: 'name',
      message: 'Name is required.',
    },
  ]

  const error = new ApiError(
    400,
    'Validation failed.',
    errors
  )

  assert.deepEqual(error.errors, errors)
})

// ========================================
// API RESPONSE
// ========================================

test('ApiResponse creates success response', () => {
  const data = {
    name: 'Velora Coffee',
  }

  const response = new ApiResponse(
    200,
    data,
    'Project retrieved.'
  )

  assert.equal(response.statusCode, 200)

  assert.equal(response.success, true)

  assert.equal(
    response.message,
    'Project retrieved.'
  )

  assert.deepEqual(response.data, data)
})

test('ApiResponse supports created status', () => {
  const response = new ApiResponse(
    201,
    { id: 'project-001' },
    'Project created.'
  )

  assert.equal(response.statusCode, 201)

  assert.equal(response.success, true)
})

test('ApiResponse marks error status as unsuccessful', () => {
  const response = new ApiResponse(
    400,
    null,
    'Invalid request.'
  )

  assert.equal(response.success, false)
})

// ========================================
// ASYNC HANDLER
// ========================================

test('asyncHandler executes async function', async () => {
  let executed = false

  const handler = asyncHandler(async () => {
    executed = true
  })

  await handler({}, {}, () => {
    assert.fail('Unexpected next() call')
  })

  assert.equal(executed, true)
})

test('asyncHandler forwards errors', async () => {
  const expectedError =
    new Error('Test error')

  let receivedError

  const handler = asyncHandler(async () => {
    throw expectedError
  })

  await handler({}, {}, (error) => {
    receivedError = error
  })

  assert.equal(
    receivedError,
    expectedError
  )
})