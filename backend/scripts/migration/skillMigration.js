import {

  classifySkills,

  matchesSkill,

} from './skillMapper.js'

import {
  fingerprint,
} from './inventory.js'

const MAX_RECORDS = 1000

// ========================================
// SAFE IDENTIFIER VALIDATION
// ========================================

export function skillId(record) {

  const id = record?._id || record?.id

  if (
    typeof id !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(id)
  ) {
    throw new Error(
      'Invalid skill identifier.'
    )
  }

  return id
}

// ========================================
// API RESPONSE VALIDATION
// ========================================

export function requireSkillResponse(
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
// LOAD COMPLETE SKILL CATALOGUE
// ========================================

export async function loadSkillCatalogue(
  request,
  admin = true
) {

  const endpoint = admin

    ? '/api/admin/skills'

    : '/api/skills'

  const records = []

  const ids = new Set()

  let total = null

  let pages = 1

  for (
    let page = 1;
    page <= pages;
    page += 1
  ) {

    const result = requireSkillResponse(

      await request(

        `${endpoint}?page=${page}&limit=50&sort=display-order`

      ),

      200,

      'Load skill catalogue'

    )

    const pagination = result?.pagination

    if (
      !Array.isArray(result?.items) ||
      pagination?.page !== page ||
      pagination.limit !== 50 ||
      !Number.isSafeInteger(pagination.total) ||
      pagination.total < 0 ||
      pagination.total > MAX_RECORDS ||
      !Number.isSafeInteger(pagination.totalPages)
    ) {

      throw new Error(
        'Invalid skill pagination response.'
      )

    }

    if (
      total !== null &&
      total !== pagination.total
    ) {

      throw new Error(
        'Skill catalogue changed during migration.'
      )

    }

    total = pagination.total

    pages = Math.max(
      1,
      Math.ceil(total / 50)
    )

    const expectedCount = Math.min(

      50,

      Math.max(
        0,
        total - (page - 1) * 50
      )

    )

    if (
      result.items.length !== expectedCount ||
      Math.max(1, pagination.totalPages) !== pages
    ) {

      throw new Error(
        'Incomplete skill catalogue.'
      )

    }

    for (const record of result.items) {

      const id = skillId(record)

      if (ids.has(id)) {

        throw new Error(
          'Duplicate skill catalogue identifier.'
        )

      }

      if (

        admin &&

        !['draft', 'published', 'archived']
          .includes(record.publicationStatus)

      ) {

        throw new Error(
          'Invalid skill publication state.'
        )

      }

      if (

        !admin &&

        record.publicationStatus != null &&

        record.publicationStatus !== 'published'

      ) {

        throw new Error(
          'Unexpected non-public skill.'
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

export function skillApprovalFingerprint(
  plans,
  records
) {

  return fingerprint({

    operation: 'skill-draft-migration-v1',

    plans: plans.map(plan => plan.payload),

    records: [...records].sort(
      (a, b) =>
        skillId(a).localeCompare(skillId(b))
    ),

  })
}

// ========================================
// CREATE APPROVED SKILL DRAFTS
// ========================================

export async function createMissingSkillDrafts(
  rows,
  {
    list,
    create,
  }
) {

  const results = []

  for (const row of rows) {

    if (
      row.action !== 'CREATE_DRAFT'
    ) {

      results.push({

        slug: row.plan.slug,

        result:
          row.action === 'MATCHING_DRAFT'

            ? 'SKIPPED_MATCHING_DRAFT'

            : 'SKIPPED_REVIEW_REQUIRED',

      })

      continue

    }

    // Recheck all existing records immediately
    // before creating the next draft.

    const [current] = classifySkills(

      [row.plan],

      await list()

    )

    if (
      current.action !== 'CREATE_DRAFT'
    ) {

      throw new Error(
        'Skill catalogue changed after approval. Run a fresh dry run.'
      )

    }

    const created = await create(

      row.plan.payload

    )

    if (

      created?.publicationStatus !== 'draft' ||

      !matchesSkill(
        row.plan.payload,
        created
      )

    ) {

      throw new Error(
        'Created skill draft verification failed.'
      )

    }

    const id = skillId(created)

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

// ========================================
// VERIFY MIGRATED DRAFTS
// ========================================

export function verifyMigratedSkills(
  plans,
  results,
  adminRecords,
  publicRecords
) {

  const publicIds = new Set(
    publicRecords.map(skillId)
  )

  for (const result of results) {

    if (
      result.result !== 'DRAFT_CREATED'
    ) {
      continue
    }

    const plan = plans.find(
      item => item.slug === result.slug
    )

    const record = adminRecords.find(
      item => skillId(item) === result.id
    )

    if (

      !plan ||

      record?.publicationStatus !== 'draft' ||

      !matchesSkill(plan.payload, record) ||

      publicIds.has(result.id)

    ) {

      throw new Error(

        `Draft verification failed: ${result.slug}`

      )
    }

  }

  return true
}