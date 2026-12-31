import {
  open,
  unlink,
  mkdtemp,
  writeFile,
} from 'node:fs/promises'

import { tmpdir } from 'node:os'
import path from 'node:path'

import {
  fingerprint,
} from './inventory.js'

import {
  buildEducationPlans,
  classifyEducations,
  educationRecordId,
} from './educationMapper.js'

import {
  requireEducationResponse,
  loadEducations,
  educationSnapshot,
  educationApproval,
  createMissingEducations,
  verifyEducationDrafts,
} from './educationMigration.js'

// ========================================
// CONFIGURATION
// ========================================

const LOCK_FILE = path.join(
  tmpdir(),
  'portfolio-v2-education-migration.lock'
)

async function acquireLock() {
  try {
    return await open(LOCK_FILE, 'wx')
  } catch {
    throw new Error(
      'Another education migration may be running.'
    )
  }
}

// ========================================
// VERIFY MONGODB TARGET
// ========================================

async function verifyDatabase(env, apiRecords) {
  if (
    env.NODE_ENV !== 'development' ||
    env.MONGODB_DB_NAME !== 'portfolio_v2' ||
    !env.MONGODB_URI
  ) {
    throw new Error(
      'Only the configured development database is allowed.'
    )
  }

  const { default: mongoose } =
    await import('mongoose')

  const client = new mongoose.mongo.MongoClient(
    env.MONGODB_URI,
    {
      tls: true,

      serverSelectionTimeoutMS: 10000,

      maxPoolSize: 2,

      retryWrites: false,

      appName: 'portfolio-education-migration-check',
    }
  )

  try {
    await client.connect()

    const database = client.db('portfolio_v2')

    const documents = await database
      .collection('educations')
      .find(
        {},
        {
          projection: {
            _id: 1,
            institution: 1,
            qualification: 1,
            fieldOfStudy: 1,
            type: 1,
            startYear: 1,
            endYear: 1,
            status: 1,
            grade: 1,
            description: 1,
            achievements: 1,
            credentialUrl: 1,
            displayOrder: 1,
            publicationStatus: 1,
          },

          maxTimeMS: 10000,
        }
      )
      .limit(1001)
      .toArray()

    if (documents.length > 1000) {
      throw new Error(
        'Education verification limit exceeded.'
      )
    }

    if (
      fingerprint(educationSnapshot(documents)) !==
      fingerprint(educationSnapshot(apiRecords))
    ) {
      throw new Error(
        'Database and education API records differ.'
      )
    }

    console.log(
      '[PASS] Development database verified'
    )

    console.log(
      '[PASS] Education records match MongoDB'
    )
  } catch {
    // Do not expose connection strings or driver errors.

    throw new Error(
      'MongoDB education verification failed.'
    )
  } finally {
    await client.close()
  }
}

// ========================================
// PRE-MIGRATION BACKUP
// ========================================

async function backupEducations(records) {
  const directory = await mkdtemp(
    path.join(
      tmpdir(),
      'portfolio-education-migration-'
    )
  )

  const filename = path.join(
    directory,
    'educations-backup.json'
  )

  await writeFile(
    filename,

    JSON.stringify(
      {
        createdAt: new Date().toISOString(),

        database: 'portfolio_v2',

        educations: records,
      },
      null,
      2
    ),

    {
      encoding: 'utf8',
      flag: 'wx',
      mode: 0o600,
    }
  )

  console.log('[BACKUP CREATED]', filename)
}

// ========================================
// MIGRATION REPORT
// ========================================

function printPlans(plans) {
  console.table(
    plans.map(plan => ({
      source: plan.sourceId,

      institution: plan.payload.institution,

      qualification: plan.payload.qualification,

      type: plan.payload.type,

      startYear:
        plan.payload.startYear ?? 'Not provided',

      endYear: plan.payload.endYear,

      status: plan.payload.status,

      grade: plan.payload.grade || 'Not provided',
    }))
  )

  console.table(
    plans
      .filter(plan => plan.credentialId)
      .map(plan => ({
        education: plan.sourceId,

        qualificationCard: plan.credentialId,

        originalDate: plan.legacyCredentialDate,
      }))
  )
}

function printClassification(rows) {
  console.table(
    rows.map(row => ({
      source: row.plan.sourceId,

      action: row.action,

      matches: row.matches,

      existingId: row.record
        ? educationRecordId(row.record)
        : 'not-created',
    }))
  )
}

// ========================================
// MAIN MIGRATION
// ========================================

async function main() {
  const args = process.argv.slice(2)

  if (
    args.length !== 1 ||
    !['--plan', '--dry-run', '--apply']
      .includes(args[0])
  ) {
    throw new Error(
      'Specify --plan, --dry-run or --apply.'
    )
  }

  const mode = args[0]

  console.log('-----------------------------------')
  console.log('Portfolio V2 Education Migration')
  console.log('Mode:', mode)
  console.log('Publishing: DISABLED')
  console.log('-----------------------------------')

  const plans = buildEducationPlans()

  printPlans(plans)

  // ======================================
  // OFFLINE PLAN
  // ======================================

  if (mode === '--plan') {
    console.log('Education records:', plans.length)

    console.log(
      'Linked qualification cards:',
      plans.filter(plan => plan.credentialId).length
    )

    console.log('Database requests: NONE')
    console.log('Database writes: 0')
    console.log('OFFLINE EDUCATION PLAN PASSED')

    return
  }

  const { env } = await import(
    '../../config/env.js'
  )

  if (
    env.NODE_ENV !== 'development' ||
    env.MONGODB_DB_NAME !== 'portfolio_v2'
  ) {
    throw new Error(
      'Migration requires the development portfolio database.'
    )
  }

  const {
    requestJson,
    createLiveAdminSession,
    closeLiveAdminSession,
  } = await import('../adminSession.js')

  // Retain the IPv4 configuration from Lesson 29.4.

  const baseUrl =
    `http://127.0.0.1:${env.PORT}`

  let session
  let lock

  try {
    if (mode === '--apply') {
      lock = await acquireLock()
    }

    const health = requireEducationResponse(
      await requestJson(baseUrl, '/api/health'),

      200,

      'API health check'
    )

    if (health.environment !== 'development') {
      throw new Error(
        'Expected a local development API.'
      )
    }

    const readiness = requireEducationResponse(
      await requestJson(
        baseUrl,
        '/api/health/ready'
      ),

      200,

      'Database readiness'
    )

    if (
      readiness.database?.connected !== true ||
      readiness.database?.reachable !== true
    ) {
      throw new Error(
        'MongoDB is not ready.'
      )
    }

    session = await createLiveAdminSession(baseUrl)

    console.log(
      '[PASS] Administrator session established'
    )

    const request = (
      pathname,
      options = {}
    ) => requestJson(
      baseUrl,
      pathname,
      {
        ...options,

        headers: {
          ...session.headers,

          ...options.headers,
        },
      }
    )

    const list = () => loadEducations(request)

    const listPublic = () => loadEducations(
      pathname => requestJson(baseUrl, pathname),

      false
    )

    const records = await list()

    await verifyDatabase(env, records)

    const rows = classifyEducations(plans, records)

    printClassification(rows)

    if (
      rows.some(
        row => row.action === 'EXISTING_REVIEW'
      )
    ) {
      throw new Error(
        'Existing education records require manual review.'
      )
    }

    const existingResults = rows
      .filter(row => row.action === 'MATCHING_DRAFT')
      .map(row => ({
        sourceId: row.plan.sourceId,

        id: educationRecordId(row.record),

        result: 'MATCHING_DRAFT',
      }))

    // Verify any existing migration drafts even in dry-run.

    verifyEducationDrafts(
      plans,
      existingResults,
      records,
      await listPublic()
    )

    const approval = educationApproval(
      plans,
      records
    )

    // ====================================
    // LIVE DRY RUN
    // ====================================

    if (mode === '--dry-run') {
      console.log(
        'Education approval SHA256:',
        approval
      )

      console.log(
        'Drafts to create:',
        rows.filter(
          row => row.action === 'CREATE_DRAFT'
        ).length
      )

      console.log(
        'Matching drafts:',
        existingResults.length
      )

      console.log('Content database writes: 0')

      console.log(
        'LIVE EDUCATION DRY RUN PASSED'
      )

      return
    }

    // ====================================
    // MIGRATION APPROVAL
    // ====================================

    if (
      process.env.MIGRATION_APPROVE !== approval
    ) {
      throw new Error(
        'Approval missing or migration plan changed.'
      )
    }

    await backupEducations(records)

    // ====================================
    // CREATE NEW DRAFTS
    // ====================================

    const results = await createMissingEducations(
      rows,

      {
        list,

        create: async payload =>
          requireEducationResponse(
            await request(
              '/api/admin/educations',

              {
                method: 'POST',

                headers: {
                  'Content-Type': 'application/json',
                },

                body: JSON.stringify(payload),
              }
            ),

            201,

            'Create education draft'
          ),
      }
    )

    // ====================================
    // FINAL VERIFICATION
    // ====================================

    const adminRecords = await list()

    const publicRecords = await listPublic()

    if (results.length !== plans.length) {
      throw new Error(
        'Education migration results are incomplete.'
      )
    }

    verifyEducationDrafts(
      plans,
      results,
      adminRecords,
      publicRecords
    )

    await verifyDatabase(env, adminRecords)

    console.table(results)

    console.log(
      'Created:',
      results.filter(
        item => item.result === 'DRAFT_CREATED'
      ).length
    )

    console.log(
      '[PASS] Education drafts are hidden from public API'
    )

    console.log('\nVerified legacy mappings:\n')

    for (const result of results) {
      console.log(
        `  '${result.id}': '${result.sourceId}',`
      )
    }

    console.log('\nEDUCATION MIGRATION COMPLETED')
    console.log('Publishing: NONE')

  } finally {
    try {
      await closeLiveAdminSession(session)
    } finally {
      if (lock) {
        await lock.close()

        await unlink(LOCK_FILE)
      }
    }
  }
}

main().catch(error => {
  console.error(
    'Education migration stopped:',

    error.name === 'ZodError'
      ? 'Education payload validation failed.'
      : error.message
  )

  console.error(
    'Review the report before attempting another migration.'
  )

  process.exitCode = 1
})