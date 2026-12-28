import ApiResponse from '../utils/ApiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

export function createContentController(
  service,
  resourceName
) {
  function respond(
    res,
    statusCode,
    data,
    message
  ) {
    return res.status(statusCode).json(
      new ApiResponse(
        statusCode,
        data,
        message
      )
    )
  }

  // ======================================
  // PUBLIC LIST
  // ======================================

  const getPublicRecords = asyncHandler(
    async (req, res) => {
      const result = await service.listRecords(
        req.validated.query,
        true
      )

      return respond(
        res,
        200,
        result,
        'Records retrieved successfully.'
      )
    }
  )

  // ======================================
  // ADMIN LIST
  // ======================================

  const getAdminRecords = asyncHandler(
    async (req, res) => {
      const result = await service.listRecords(
        req.validated.query,
        false
      )

      return respond(
        res,
        200,
        result,
        'Records retrieved successfully.'
      )
    }
  )

  // ======================================
  // GET INDIVIDUAL RECORD
  // ======================================

  const getRecordById = asyncHandler(
    async (req, res) => {
      const result = await service.getRecordById(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        result,
        `${resourceName} retrieved successfully.`
      )
    }
  )

  // ======================================
  // CREATE RECORD
  // ======================================

  const createRecord = asyncHandler(
    async (req, res) => {
      const result = await service.createRecord(
        req.validated.body
      )

      return respond(
        res,
        201,
        result,
        `${resourceName} created successfully.`
      )
    }
  )

  // ======================================
  // UPDATE RECORD
  // ======================================

  const updateRecord = asyncHandler(
    async (req, res) => {
      const result = await service.updateRecord(
        req.validated.params.id,
        req.validated.body
      )

      return respond(
        res,
        200,
        result,
        `${resourceName} updated successfully.`
      )
    }
  )

  // ======================================
  // PUBLISH RECORD
  // ======================================

  const publishRecord = asyncHandler(
    async (req, res) => {
      const result = await service.publishRecord(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        result,
        `${resourceName} published successfully.`
      )
    }
  )

  // ======================================
  // ARCHIVE RECORD
  // ======================================

  const archiveRecord = asyncHandler(
    async (req, res) => {
      const result = await service.archiveRecord(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        result,
        `${resourceName} archived successfully.`
      )
    }
  )

  // ======================================
  // RETURN TO DRAFT
  // ======================================

  const draftRecord = asyncHandler(
    async (req, res) => {
      const result = await service.draftRecord(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        result,
        `${resourceName} returned to draft.`
      )
    }
  )

  // ======================================
  // DELETE RECORD
  // ======================================

  const deleteRecord = asyncHandler(
    async (req, res) => {
      const result = await service.deleteRecord(
        req.validated.params.id
      )

      return respond(
        res,
        200,
        result,
        `${resourceName} deleted successfully.`
      )
    }
  )

  return {
    getPublicRecords,
    getAdminRecords,
    getRecordById,
    createRecord,
    updateRecord,
    publishRecord,
    archiveRecord,
    draftRecord,
    deleteRecord,
  }
}