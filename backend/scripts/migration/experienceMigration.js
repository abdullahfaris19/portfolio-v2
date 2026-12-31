import {

  recordId,

  classifyExperiences,

  matchesExperience,

} from './experienceMapper.js'

import {

  fingerprint,

} from './inventory.js'

const MAX_RECORDS = 1000

// ========================================
// API RESPONSE VALIDATION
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
// LOAD COMPLETE EXPERIENCE CATALOGUE
// ========================================

export async function loadExperiences(
  request,
  admin = true
) {

  const endpoint = admin

    ? '/api/admin/experiences'

    : '/api/experiences'

  const records = []

  const ids = new Set()

  let total = null

  let pages = 1

  for (

    let page = 1;

    page <= pages;

    page++

  ) {

    const result = requireResponse(

      await request(

        `${endpoint}?page=${page}&limit=50&sort=display-order`

      ),

      200,

      'Load experience catalogue'

    )

    const meta = result?.pagination

    if (

      !Array.isArray(result?.items) ||

      meta?.page !== page ||

      meta.limit !== 50 ||

      !Number.isSafeInteger(meta.total) ||

      meta.total < 0 ||

      meta.total > MAX_RECORDS ||

      !Number.isSafeInteger(meta.totalPages)

    ) {

      throw new Error(
        'Invalid experience catalogue response.'
      )

    }

    if (
      total !== null &&
      total !== meta.total
    ) {

      throw new Error(
        'Experience catalogue changed while reading.'
      )

    }

    total = meta.total

    pages = Math.max(
      1,
      Math.ceil(total / 50)
    )

    const count = Math.min(

      50,

      Math.max(
        0,
        total - (page - 1) * 50
      )

    )

    if (

      count !== result.items.length ||

      Math.max(1, meta.totalPages) !== pages

    ) {

      throw new Error(
        'Incomplete experience catalogue.'
      )

    }

    for (const record of result.items) {

      const id = recordId(record)

      if (ids.has(id)) {

        throw new Error(
          'Duplicate experience record ID.'
        )

      }

      if (

        admin &&

        !['draft', 'published', 'archived']
          .includes(record.publicationStatus)

      ) {

        throw new Error(
          'Invalid experience publication state.'
        )

      }

      if (

        !admin &&

        record.publicationStatus != null &&

        record.publicationStatus !== 'published'

      ) {

        throw new Error(
          'Non-public experience returned.'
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

export function experienceApproval(
  plans,
  records
) {

  return fingerprint({

    operation: 'experience-draft-migration-v1',

    plans,

    records: [...records].sort(

      (a, b) =>

        recordId(a).localeCompare(recordId(b))

    ),

  })
}

// ========================================
// CREATE MISSING EXPERIENCE DRAFTS
// ========================================

export async function createMissingExperiences(

  rows,

  {

    list,

    checkRelationship,

    create,

  }

) {

  const results = []

  for (const row of rows) {

    if (
      row.action !== 'CREATE_DRAFT'
    ) {

      results.push({

        sourceId: row.plan.sourceId,

        id: row.record
          ? recordId(row.record)
          : null,

        result: row.action,

      })

      continue

    }

    await checkRelationship(row.plan)

    // Perform a fresh duplicate check before writing.

    const [current] = classifyExperiences(

      [row.plan],

      await list()

    )

    if (
      current.action !== 'CREATE_DRAFT'
    ) {

      throw new Error(
        'Experience changed after approval. Run a fresh dry run.'
      )

    }

    const created = await create(

      row.plan.payload

    )

    if (

      created?.publicationStatus !== 'draft' ||

      !matchesExperience(
        row.plan.payload,
        created
      )

    ) {

      throw new Error(
        'Created experience verification failed.'
      )

    }

    const id = recordId(created)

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
// VERIFY DRAFT PROTECTION
// ========================================

export function verifyMigratedExperiences(

  plans,

  results,

  adminRecords,

  publicRecords

) {

  const publicIds = new Set(

    publicRecords.map(recordId)

  )

  for (const result of results) {

    if (

      !['DRAFT_CREATED', 'MATCHING_DRAFT']
        .includes(result.result)

    ) {

      continue

    }

    const plan = plans.find(

      item => item.sourceId === result.sourceId

    )

    const record = adminRecords.find(

      item => recordId(item) === result.id

    )

    if (

      !plan ||

      record?.publicationStatus !== 'draft' ||

      !matchesExperience(
        plan.payload,
        record
      ) ||

      publicIds.has(result.id)

    ) {

      throw new Error(
        'Experience draft protection verification failed.'
      )

    }

  }

  return true
}