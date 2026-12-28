import ApiError from '../utils/ApiError.js'

import {
  CONTENT_STATUS,
} from '../constants/modelConstants.js'

// ========================================
// SEARCH HELPER
// ========================================

function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  )
}

// ========================================
// DATABASE ERROR TRANSLATION
// ========================================

function translateDatabaseError(error, resourceName) {
  if (error.code === 11000) {
    throw new ApiError(
      409,
      `${resourceName} already exists.`
    )
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(
      error.errors || {}
    ).map((issue) => ({
      field: issue.path,
      message: issue.message,
    }))

    throw new ApiError(
      400,
      `${resourceName} validation failed.`,
      errors
    )
  }

  if (error.name === 'VersionError') {
    throw new ApiError(
      409,
      'Record changed. Reload it and try again.'
    )
  }

  throw error
}

// ========================================
// REUSABLE CONTENT SERVICE
// ========================================

export function createContentService({
  Model,
  resourceName,
  publicFields,
  writableFields,
  searchFields = [],
  filterFields = [],
  defaultSort = {
    displayOrder: 1,
    createdAt: -1,
    _id: 1,
  },
  validateDocument = async () => {},
}) {
  const sortOptions = {
    'display-order': defaultSort,

    newest: {
      createdAt: -1,
      _id: 1,
    },

    oldest: {
      createdAt: 1,
      _id: 1,
    },
  }

  // ======================================
  // ALLOWED FIELDS
  // ======================================

  function pickWritableFields(data) {
    return Object.fromEntries(
      Object.entries(data).filter(
        ([field]) => writableFields.includes(field)
      )
    )
  }

  // ======================================
  // FILTER BUILDER
  // ======================================

  function buildFilters(query, publicOnly) {
    const filters = {}

    if (publicOnly) {
      filters.publicationStatus =
        CONTENT_STATUS.PUBLISHED
    } else if (query.publicationStatus) {
      filters.publicationStatus =
        query.publicationStatus
    }

    for (const field of filterFields) {
      if (query[field] !== undefined) {
        filters[field] = query[field]
      }
    }

    if (query.search && searchFields.length) {
      const search = new RegExp(
        escapeRegex(query.search),
        'i'
      )

      filters.$or = searchFields.map(
        (field) => ({
          [field]: search,
        })
      )
    }

    return filters
  }

  // ======================================
  // FIND REQUIRED RECORD
  // ======================================

  async function findRequired(id) {
    const record = await Model.findById(id)

    if (!record) {
      throw new ApiError(
        404,
        `${resourceName} not found.`
      )
    }

    return record
  }

  // ======================================
  // SAVE RECORD
  // ======================================

  async function saveRecord(record) {
    try {
      await record.validate()

      await validateDocument(record)

      return await record.save()
    } catch (error) {
      translateDatabaseError(
        error,
        resourceName
      )
    }
  }

  // ======================================
  // LIST RECORDS
  // ======================================

  async function listRecords(
    query,
    publicOnly = true
  ) {
    const filters = buildFilters(
      query,
      publicOnly
    )

    const page = query.page
    const limit = query.limit

    const skip = (page - 1) * limit

    const databaseQuery = Model
      .find(filters)
      .sort(
        sortOptions[query.sort] ||
        defaultSort
      )
      .skip(skip)
      .limit(limit)

    if (publicOnly) {
      databaseQuery.select(publicFields)
    }

    const [items, total] = await Promise.all([
      databaseQuery.exec(),

      Model.countDocuments(filters).exec(),
    ])

    const totalPages = Math.ceil(
      total / limit
    )

    return {
      items,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    }
  }

  // ======================================
  // GET ADMIN RECORD
  // ======================================

  async function getRecordById(id) {
    return findRequired(id)
  }

  // ======================================
  // CREATE DRAFT
  // ======================================

  async function createRecord(data) {
    const record = new Model({
      ...pickWritableFields(data),

      publicationStatus:
        CONTENT_STATUS.DRAFT,
    })

    return saveRecord(record)
  }

  // ======================================
  // UPDATE RECORD
  // ======================================

  async function updateRecord(id, data) {
    const record = await findRequired(id)

    if (
      record.publicationStatus ===
      CONTENT_STATUS.ARCHIVED
    ) {
      throw new ApiError(
        409,
        'Return the archived record to draft before editing.'
      )
    }

    const updates = pickWritableFields(data)

    // Slugs remain stable after creation.
    delete updates.slug

    if (!Object.keys(updates).length) {
      throw new ApiError(
        400,
        'No writable update fields provided.'
      )
    }

    for (
      const [field, value] of Object.entries(updates)
    ) {
      record.set(field, value)
    }

    return saveRecord(record)
  }

  // ======================================
  // PUBLISH RECORD
  // ======================================

  async function publishRecord(id) {
    const record = await findRequired(id)

    if (
      record.publicationStatus ===
      CONTENT_STATUS.ARCHIVED
    ) {
      throw new ApiError(
        409,
        'Return the archived record to draft before publishing.'
      )
    }

    record.publicationStatus =
      CONTENT_STATUS.PUBLISHED

    return saveRecord(record)
  }

  // ======================================
  // ARCHIVE RECORD
  // ======================================

  async function archiveRecord(id) {
    const record = await findRequired(id)

    record.publicationStatus =
      CONTENT_STATUS.ARCHIVED

    return saveRecord(record)
  }

  // ======================================
  // RETURN TO DRAFT
  // ======================================

  async function draftRecord(id) {
    const record = await findRequired(id)

    record.publicationStatus =
      CONTENT_STATUS.DRAFT

    return saveRecord(record)
  }

  // ======================================
  // DELETE ARCHIVED RECORD
  // ======================================

  async function deleteRecord(id) {
    const record = await findRequired(id)

    if (
      record.publicationStatus !==
      CONTENT_STATUS.ARCHIVED
    ) {
      throw new ApiError(
        409,
        'Archive the record before deleting it.'
      )
    }

    const result = await Model.deleteOne({
      _id: id,

      publicationStatus:
        CONTENT_STATUS.ARCHIVED,

      __v: record.__v,
    })

    if (result.deletedCount !== 1) {
      throw new ApiError(
        409,
        'Record changed. Reload it and try again.'
      )
    }

    return {
      id: String(record._id),
      deleted: true,
    }
  }

  return {
    listRecords,
    getRecordById,
    createRecord,
    updateRecord,
    publishRecord,
    archiveRecord,
    draftRecord,
    deleteRecord,
  }
}