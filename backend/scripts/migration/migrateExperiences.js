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

  recordId,

  day,

  buildExperiencePlans,

  classifyExperiences,

  resolveRelatedProject,

} from './experienceMapper.js'

import {

  requireResponse,

  loadExperiences,

  experienceApproval,

  createMissingExperiences,

  verifyMigratedExperiences,

} from './experienceMigration.js'

import {

  loadAdminProjects,

} from './projectMigration.js'

// ========================================
// LOCAL MIGRATION LOCK
// ========================================

const LOCK_FILE = path.join(

  tmpdir(),

  'portfolio-v2-experience-migration.lock'

)

async function acquireLock() {

  try {

    return await open(

      LOCK_FILE,

      'wx'

    )

  } catch {

    throw new Error(
      'Another migration may be running or a previous migration lock remains.'
    )

  }
}

// ========================================
// VERIFY DATABASE TARGET AND RELATIONSHIP
// ========================================

async function verifyDatabase(

  env,

  plans,

  records

) {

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

      appName:
        'portfolio-experience-migration-check',

    }

  )

  try {

    await client.connect()

    const database =
      client.db('portfolio_v2')

    const documents = await database

      .collection('experiences')

      .find(

        {},

        {

          projection: {

            _id: 1,

            company: 1,

            role: 1,

            startDate: 1,

            publicationStatus: 1,

          },

          maxTimeMS: 10000,

        }

      )

      .limit(1001)

      .toArray()

    const identities = items =>

      items.map(item => ({

        id: String(item._id || item.id),

        company: item.company,

        role: item.role,

        startDate: day(item.startDate),

        publicationStatus:
          item.publicationStatus,

      }))

        .sort(

          (a, b) =>

            a.id.localeCompare(b.id)

        )

    if (

      fingerprint(identities(documents)) !==

      fingerprint(identities(records))

    ) {

      throw new Error(
        'Database and experience API records differ.'
      )

    }

    for (const plan of plans) {

      const project = await database

        .collection('projects')

        .findOne({

          slug: plan.relatedSlug,

        })

      if (

        !project ||

        String(project._id) !== plan.related.id ||

        project.publicationStatus !==
          plan.related.publicationStatus

      ) {

        throw new Error(
          'Related project database verification failed.'
        )

      }

    }

    console.log(
      '[PASS] Development database verified'
    )

    console.log(
      '[PASS] Experience records match MongoDB'
    )

    console.log(
      '[PASS] Related project database ID verified'
    )

  } catch {

    throw new Error(
      'MongoDB experience verification failed.'
    )

  } finally {

    await client.close()

  }
}

// ========================================
// PRE-MIGRATION BACKUP
// ========================================

async function backupExperiences(records) {

  const directory = await mkdtemp(

    path.join(
      tmpdir(),
      'portfolio-experience-migration-'
    )

  )

  const filename = path.join(

    directory,

    'experiences-backup.json'

  )

  await writeFile(

    filename,

    JSON.stringify(

      {

        createdAt: new Date().toISOString(),

        database: 'portfolio_v2',

        experiences: records,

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

  console.log(

    '[BACKUP CREATED]',

    filename

  )
}

// ========================================
// REPORT HELPERS
// ========================================

function printPlans(plans) {

  console.table(

    plans.map(plan => ({

      source: plan.sourceId,

      company: plan.payload.company,

      role: plan.payload.role,

      startDate: day(plan.payload.startDate),

      current: plan.payload.isCurrent,

      relatedProject: plan.relatedSlug,

      relationship:

        plan.related

          ? 'VERIFIED'

          : 'PENDING_DB_LINK',

    }))

  )

  for (const plan of plans) {

    console.log(
      'Responsibilities:',
      plan.payload.responsibilities.length
    )

    console.log(
      'Completed achievements:',
      plan.payload.achievements.length
    )

    console.log(
      'Technologies used:',
      plan.payload.technologies.length
    )

  }
}

function printClassification(rows) {

  console.table(

    rows.map(row => ({

      source: row.plan.sourceId,

      company: row.plan.payload.company,

      relatedProject: row.plan.relatedSlug,

      relatedProjectId: row.plan.related?.id,

      action: row.action,

      matches: row.matches,

      existingId:

        row.record

          ? recordId(row.record)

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

  console.log('Portfolio V2 Experience Migration')

  console.log('Mode:', mode)

  console.log('Publishing: DISABLED')

  console.log('-----------------------------------')

  // ======================================
  // OFFLINE PLAN
  // ======================================

  if (mode === '--plan') {

    const plans = buildExperiencePlans()

    printPlans(plans)

    console.log(
      'Database requests: NONE'
    )

    console.log(
      'Database writes: 0'
    )

    console.log(
      'OFFLINE EXPERIENCE PLAN PASSED'
    )

    return

  }

  // ======================================
  // LIVE DEVELOPMENT CONFIGURATION
  // ======================================

  const { env } =
    await import('../../config/env.js')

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

  const baseUrl =

    `http://localhost:${env.PORT}`

  let session

  let lock

  try {

    if (mode === '--apply') {

      lock = await acquireLock()

    }

    const health = requireResponse(

      await requestJson(
        baseUrl,
        '/api/health'
      ),

      200,

      'API health check'

    )

    if (
      health.environment !== 'development'
    ) {

      throw new Error(
        'Expected a local development API.'
      )

    }

    requireResponse(

      await requestJson(
        baseUrl,
        '/api/health/ready'
      ),

      200,

      'Database readiness'

    )

    session =

      await createLiveAdminSession(baseUrl)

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

    const list = () =>

      loadExperiences(request)

    const listProjects = () =>

      loadAdminProjects(request)

    const projectRecords =

      await listProjects()

    const plans =

      buildExperiencePlans(projectRecords)

    const records = await list()

    await verifyDatabase(

      env,

      plans,

      records

    )

    const rows = classifyExperiences(

      plans,

      records

    )

    printPlans(plans)

    printClassification(rows)

    const approval = experienceApproval(

      plans,

      records

    )

    // ====================================
    // LIVE DRY RUN
    // ====================================

    if (mode === '--dry-run') {

      console.log(

        'Experience approval SHA256:',

        approval

      )

      console.log(
        'Content database writes: 0'
      )

      console.log(
        'LIVE EXPERIENCE DRY RUN PASSED'
      )

      return

    }

    // ====================================
    // REQUIRE APPROVED PLAN
    // ====================================

    if (

      process.env.MIGRATION_APPROVE !==
      approval

    ) {

      throw new Error(
        'Approval missing or migration plan changed.'
      )

    }

    await backupExperiences(records)

    // ====================================
    // CREATE EXPERIENCE DRAFTS
    // ====================================

    const results =
      await createMissingExperiences(

        rows,

        {

          list,

          checkRelationship: async plan => {

            const related =

              resolveRelatedProject(

                plan.relatedSlug,

                await listProjects()

              )

            if (

              fingerprint(related) !==

              fingerprint(plan.related)

            ) {

              throw new Error(
                'Related project changed after approval.'
              )

            }

          },

          create: async payload =>

            requireResponse(

              await request(

                '/api/admin/experiences',

                {

                  method: 'POST',

                  headers: {

                    'Content-Type':
                      'application/json',

                  },

                  body: JSON.stringify(payload),

                }

              ),

              201,

              'Create experience draft'

            ),

        }

      )

    // ====================================
    // VERIFY DATABASE AND PUBLIC API
    // ====================================

    const adminRecords = await list()

    const publicRecords =

      await loadExperiences(

        pathname =>

          requestJson(
            baseUrl,
            pathname
          ),

        false

      )

    verifyMigratedExperiences(

      plans,

      results,

      adminRecords,

      publicRecords

    )

    await verifyDatabase(

      env,

      plans,

      adminRecords

    )

    console.table(results)

    console.log(
      '[PASS] Experience drafts remain hidden from public API'
    )

    console.log(

      'Created:',

      results.filter(

        result =>
          result.result === 'DRAFT_CREATED'

      ).length

    )

    console.log(
      'EXPERIENCE MIGRATION COMPLETED'
    )

    console.log(
      'Publishing: NONE'
    )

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

    'Experience migration stopped:',

    error.name === 'ZodError'

      ? 'Experience payload validation failed.'

      : error.message

  )

  console.error(
    'Review the report before attempting another migration.'
  )

  process.exitCode = 1

})