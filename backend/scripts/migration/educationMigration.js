import {
  educationRecordId,
  canonicalEducation,
  classifyEducations,
  matchesEducation,
} from './educationMapper.js'

import {
  fingerprint,
} from './inventory.js'

const PAGE_SIZE = 50
const MAX_RECORDS = 1000

// ========================================
// API RESPONSE VALIDATION
// ========================================

export function requireEducationResponse(
  response,
  expectedStatus,
  operation
) {
  if (
    response?.status !== expectedStatus ||
    response.body?.success !== true
  ) {
    throw new Error(
      `${operation} failed: HTTP ${
        response?.status ?? 'unknown'
      }`
    )
  }

  return response.body.data
}

// ========================================
// LOAD ALL EDUCATION RECORDS
// ========================================

export async function loadEducations(
  request,
  admin = true
) {
  const endpoint = admin
    ? '/api/admin/educations'
    : '/api/educations'

  const records = []
  const ids = new Set()

  let total = null
  let pages = 1

  for (let page = 1; page <= pages; page++) {
    const result = requireEducationResponse(
      await request(
        `${endpoint}?page=${page}&limit=${PAGE_SIZE}&sort=display-order`
      ),
      200,
      'Load education catalogue'
    )

    const meta = result?.pagination

    if (
      !Array.isArray(result?.items) ||
      meta?.page !== page ||
      meta.limit !== PAGE_SIZE ||
      !Number.isSafeInteger(meta.total) ||
      meta.total < 0 ||
      meta.total > MAX_RECORDS ||
      !Number.isSafeInteger(meta.totalPages) ||
      meta.totalPages < 0
    ) {
      throw new Error(
        'Invalid education catalogue response.'
      )
    }

    if (
      total !== null &&
      total !== meta.total
    ) {
      throw new Error(
        'Education catalogue changed while reading.'
      )
    }

    total = meta.total

    pages = Math.max(
      1,
      Math.ceil(total / PAGE_SIZE)
    )

    const expectedCount = Math.min(
      PAGE_SIZE,
      Math.max(
        0,
        total - (page - 1) * PAGE_SIZE
      )
    )

    if (
      result.items.length !== expectedCount ||
      Math.max(1, meta.totalPages) !== pages
    ) {
      throw new Error(
        'Incomplete education catalogue.'
      )
    }

    for (const record of result.items) {
      const id = educationRecordId(record)

      if (ids.has(id)) {
        throw new Error(
          'Duplicate education record ID.'
        )
      }

      if (
        admin &&
        !['draft', 'published', 'archived']
          .includes(record.publicationStatus)
      ) {
        throw new Error(
          'Invalid education publication state.'
        )
      }

      if (
        !admin &&
        record.publicationStatus != null &&
        record.publicationStatus !== 'published'
      ) {
        throw new Error(
          'Non-public education returned.'
        )
      }

      ids.add(id)
      records.push(record)
    }
  }

  return records
}

// ========================================
// CANONICAL RECORD SNAPSHOT
// ========================================

export function educationSnapshot(records) {
  return records
    .map(record => ({
      id: educationRecordId(record),

      publicationStatus: record.publicationStatus,

      ...canonicalEducation(record),
    }))
    .sort((a, b) => a.id.localeCompare(b.id))
}

// ========================================
// MIGRATION APPROVAL
// ========================================

export function educationApproval(plans, records) {
  return fingerprint({
    operation: 'education-draft-migration-v1',

    plans,

    records: [...records].sort(
      (a, b) =>
        educationRecordId(a)
          .localeCompare(educationRecordId(b))
    ),
  })
}

// ========================================
// CREATE MISSING EDUCATION DRAFTS
// ========================================

export async function createMissingEducations(
  rows,
  {
    list,
    create,
  }
) {
  if (
    rows.some(row => row.action === 'EXISTING_REVIEW')
  ) {
    throw new Error(
      'Existing education records require manual review.'
    )
  }

  const results = []

  for (const row of rows) {
    if (row.action === 'MATCHING_DRAFT') {
      results.push({
        sourceId: row.plan.sourceId,
        id: educationRecordId(row.record),
        result: 'MATCHING_DRAFT',
      })

      continue
    }

    if (row.action !== 'CREATE_DRAFT') {
      throw new Error('Unexpected migration action.')
    }

    // Fresh duplicate check before every creation.

    const [current] = classifyEducations(
      [row.plan],
      await list()
    )

    if (current.action !== 'CREATE_DRAFT') {
      throw new Error(
        'Education changed after approval. Run a fresh dry run.'
      )
    }

    const created = await create(
      row.plan.payload
    )

    if (
      created?.publicationStatus !== 'draft' ||
      !matchesEducation(row.plan.payload, created)
    ) {
      throw new Error(
        'Created education verification failed.'
      )
    }

    const id = educationRecordId(created)

    results.push({
      sourceId: row.plan.sourceId,
      id,
      result: 'DRAFT_CREATED',
    })

    console.log(
      '[CREATED DRAFT]',
      row.plan.sourceId,
      id
    )
  }

  return results
}

// ========================================
// VERIFY DATABASE DRAFT PROTECTION
// ========================================

export function verifyEducationDrafts(
  plans,
  results,
  adminRecords,
  publicRecords
) {
  const publicIds = new Set(
    publicRecords.map(educationRecordId)
  )

  const verifiedIds = new Set()
  const verifiedSources = new Set()

  for (const result of results) {
    if (
      !['DRAFT_CREATED', 'MATCHING_DRAFT']
        .includes(result.result)
    ) {
      throw new Error(
        'Unexpected education verification result.'
      )
    }

    const plan = plans.find(
      item => item.sourceId === result.sourceId
    )

    const record = adminRecords.find(
      item => educationRecordId(item) === result.id
    )

    if (
      !plan ||
      record?.publicationStatus !== 'draft' ||
      !matchesEducation(plan.payload, record) ||
      publicIds.has(result.id) ||
      verifiedIds.has(result.id) ||
      verifiedSources.has(result.sourceId)
    ) {
      throw new Error(
        'Education draft protection verification failed.'
      )
    }

    verifiedIds.add(result.id)
    verifiedSources.add(result.sourceId)
  }

  return true
}