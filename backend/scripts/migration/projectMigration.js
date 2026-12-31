import {
  classifyProjects,
  matchesPayload,
} from './projectMapper.js'

import {
  fingerprint,
} from './inventory.js'

const MAX_PROJECTS = 1000

// ========================================
// MONGODB IDENTIFIER VALIDATION
// ========================================

export function projectId(record) {

  const id = record?._id || record?.id

  if (
    typeof id !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(id)
  ) {
    throw new Error(
      'Invalid project identifier.'
    )
  }

  return id
}

// ========================================
// SAFE API RESPONSE HANDLING
// ========================================

export function requireResponse(
  response,
  status,
  operation
) {

  if (
    response?.status !== status ||
    response.body?.success !== true
  ) {
    throw new Error(
      `${operation} failed: HTTP ${response?.status ?? 'unknown'}`
    )
  }

  return response.body.data
}

// ========================================
// LOAD ALL ADMIN PROJECTS
// ========================================

export async function loadAdminProjects(
  request
) {

  const records = []

  const ids = new Set()

  let expectedTotal = null

  let pages = 1

  for (
    let page = 1;
    page <= pages;
    page += 1
  ) {

    const result = requireResponse(

      await request(
        `/api/admin/projects?page=${page}&limit=50&sort=display-order`
      ),

      200,

      'Admin project catalogue'

    )

    const pagination = result?.pagination

    if (
      !Array.isArray(result?.projects) ||
      pagination?.page !== page ||
      pagination.limit !== 50 ||
      !Number.isSafeInteger(pagination.total) ||
      pagination.total < 0 ||
      pagination.total > MAX_PROJECTS
    ) {
      throw new Error(
        'Invalid project catalogue pagination.'
      )
    }

    if (
      expectedTotal !== null &&
      expectedTotal !== pagination.total
    ) {
      throw new Error(
        'Project catalogue changed during migration.'
      )
    }

    expectedTotal = pagination.total

    pages = Math.max(
      1,
      Math.ceil(expectedTotal / 50)
    )

    const expectedCount = Math.min(
      50,
      Math.max(
        0,
        expectedTotal - (page - 1) * 50
      )
    )

    if (
      result.projects.length !== expectedCount ||
      Math.max(1, pagination.totalPages) !== pages
    ) {
      throw new Error(
        'Incomplete project catalogue.'
      )
    }

    for (const record of result.projects) {

      const id = projectId(record)

      if (
        ids.has(id) ||
        !['draft', 'published', 'archived']
          .includes(record.publicationStatus)
      ) {
        throw new Error(
          'Invalid or duplicated catalogue record.'
        )
      }

      ids.add(id)

      records.push(record)

    }
  }

  return records
}

// ========================================
// APPROVAL FINGERPRINT
// ========================================

export function approvalFingerprint(
  mode,
  plans,
  records,
  media
) {

  return fingerprint({

    mode,

    plans: plans.map(plan => ({
      slug: plan.slug,
      payload: plan.payload,
    })),

    records: [...records].sort(
      (a, b) =>
        projectId(a).localeCompare(projectId(b))
    ),

    media,

  })
}

// ========================================
// CREATE MISSING DRAFTS
// ========================================

export async function createMissingDrafts(
  rows,
  {
    list,
    create,
    verifyHidden,
  }
) {

  const results = []

  for (const row of rows) {

    if (row.action !== 'CREATE_DRAFT') {

      results.push({

        slug: row.plan.slug,

        result: 'SKIPPED_EXISTING',

      })

      continue
    }

    // Recheck immediately before creating.

    const [current] = classifyProjects(
      [row.plan],
      await list()
    )

    if (
      current.action !== 'CREATE_DRAFT'
    ) {
      throw new Error(
        'A project changed after approval. Run a new dry run.'
      )
    }

    const created = await create(
      row.plan.payload
    )

    if (
      created?.publicationStatus !== 'draft' ||
      created.publishedAt != null ||
      !matchesPayload(
        row.plan.payload,
        created
      )
    ) {
      throw new Error(
        'Created draft verification failed.'
      )
    }

    const id = projectId(created)

    await verifyHidden(row.plan.slug)

    results.push({

      slug: row.plan.slug,

      id,

      result: 'DRAFT_CREATED',

    })

    console.log(
      '[CREATED DRAFT]',
      row.plan.slug
    )

  }

  return results
}