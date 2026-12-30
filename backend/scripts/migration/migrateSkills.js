import {

  readFile,

  mkdtemp,

  writeFile,

} from 'node:fs/promises'

import { tmpdir } from 'node:os'

import path from 'node:path'

import {

  buildSkillPlans,

  classifySkills,

} from './skillMapper.js'

import {

  skillId,

  requireSkillResponse,

  loadSkillCatalogue,

  skillApprovalFingerprint,

  createMissingSkillDrafts,

  verifyMigratedSkills,

} from './skillMigration.js'

// ========================================
// PROFICIENCY CONFIGURATION
// ========================================

async function loadLevels() {

  try {

    const contents = await readFile(

      new URL(
        './skillLevels.json',
        import.meta.url
      ),

      'utf8'

    )

    // Windows PowerShell may write a UTF-8 BOM.

    return JSON.parse(

      contents.replace(/^\uFEFF/, '')

    )

  } catch {

    throw new Error(
      'Unable to read skillLevels.json. Complete proficiency configuration first.'
    )

  }
}

// ========================================
// VERIFY DATABASE AND UNIQUE INDEX
// ========================================

async function verifyDatabase(
  env,
  records
) {

  if (

    env.NODE_ENV !== 'development' ||

    env.MONGODB_DB_NAME !== 'portfolio_v2' ||

    !env.MONGODB_URI

  ) {

    throw new Error(
      'Migration requires the configured development database.'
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

      appName: 'portfolio-skill-migration-check',

    }

  )

  try {

    await client.connect()

    const collection = client

      .db('portfolio_v2')

      .collection('skills')

    const indexes = await collection

      .listIndexes()

      .toArray()

    const validUniqueIndex = indexes.some(

      index =>

        index.unique === true &&

        Object.keys(index.key).length === 1 &&

        index.key.slug === 1 &&

        !index.sparse &&

        !index.partialFilterExpression

    )

    if (!validUniqueIndex) {

      throw new Error(
        'Unique skill slug index is missing.'
      )

    }

    const documents = await collection.find(

      {},

      {

        projection: {

          _id: 1,

          slug: 1,

          name: 1,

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

        slug: item.slug,

        name: item.name,

        status: item.publicationStatus,

      }))

        .sort(
          (a, b) =>
            a.id.localeCompare(b.id)
        )

    if (

      JSON.stringify(identities(documents)) !==

      JSON.stringify(identities(records))

    ) {

      throw new Error(
        'API and MongoDB skill records do not match.'
      )

    }

    console.log(
      '[PASS] Development database verified'
    )

    console.log(
      '[PASS] Unique skill slug index verified'
    )

    console.log(
      '[PASS] API and MongoDB skill identities match'
    )

  } catch {

    throw new Error(
      'MongoDB skill verification failed. Check the connection, skills collection and unique slug index.'
    )

  } finally {

    await client.close()

  }
}

// ========================================
// BACKUP EXISTING SKILLS
// ========================================

async function backupSkills(records) {

  const directory = await mkdtemp(

    path.join(
      tmpdir(),
      'portfolio-skill-migration-'
    )

  )

  const destination = path.join(

    directory,

    'skills-backup.json'

  )

  await writeFile(

    destination,

    JSON.stringify(

      {

        createdAt: new Date().toISOString(),

        database: 'portfolio_v2',

        skills: records,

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

    destination

  )
}

// ========================================
// REPORT HELPERS
// ========================================

function printPlans(plans) {

  console.table(

    plans.map(plan => ({

      slug: plan.slug,

      name: plan.payload.name,

      category: plan.payload.category,

      level: plan.payload.level,

      icon: plan.payload.iconKey,

      color: plan.payload.color,

      order: plan.payload.displayOrder,

    }))

  )
}

function printClassification(rows) {

  console.table(

    rows.map(row => ({

      slug: row.plan.slug,

      level: row.plan.payload.level,

      action: row.action,

      matches: row.matches,

      publication:
        row.record?.publicationStatus ||
        'not-created',

    }))

  )

  console.log(

    'New draft candidates:',

    rows.filter(
      row => row.action === 'CREATE_DRAFT'
    ).length

  )

  console.log(

    'Matching drafts:',

    rows.filter(
      row => row.action === 'MATCHING_DRAFT'
    ).length

  )

  console.log(

    'Manual review required:',

    rows.filter(
      row => row.action === 'EXISTING_REVIEW'
    ).length

  )
}

// ========================================
// MAIN MIGRATION PROGRAM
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

  console.log('Portfolio V2 Technology Migration')

  console.log('Mode:', mode)

  console.log('Publishing: DISABLED')

  console.log('-----------------------------------')

  const levels = await loadLevels()

  const plans = buildSkillPlans(levels)

  console.log(

    'Validated technologies:',

    plans.length

  )

  // ======================================
  // OFFLINE MIGRATION PLAN
  // ======================================

  if (mode === '--plan') {

    printPlans(plans)

    console.log('Database requests: NONE')

    console.log('Database writes: 0')

    console.log('OFFLINE SKILL PLAN PASSED')

    return

  }

  // ======================================
  // LOCAL DEVELOPMENT API
  // ======================================

  const { env } =
    await import('../../config/env.js')

  if (

    env.NODE_ENV !== 'development' ||

    env.MONGODB_DB_NAME !== 'portfolio_v2'

  ) {

    throw new Error(
      'Only the development portfolio database is allowed.'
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

  try {

    const health = requireSkillResponse(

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
        'Expected the local development API.'
      )

    }

    requireSkillResponse(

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

    const publicRequest = pathname =>

      requestJson(
        baseUrl,
        pathname
      )

    const list = () =>

      loadSkillCatalogue(request)

    const records = await list()

    await verifyDatabase(
      env,
      records
    )

    const rows = classifySkills(
      plans,
      records
    )

    printClassification(rows)

    const approval = skillApprovalFingerprint(

      plans,

      records

    )

    // ====================================
    // LIVE DRY RUN
    // ====================================

    if (mode === '--dry-run') {

      console.log(

        'Skill approval SHA256:',

        approval

      )

      console.log('Content database writes: 0')

      console.log('Publishing: NONE')

      console.log('LIVE SKILL DRY RUN PASSED')

      return

    }

    // ====================================
    // VERIFY ADMINISTRATOR APPROVAL
    // ====================================

    if (

      process.env.MIGRATION_APPROVE !==
      approval

    ) {

      throw new Error(
        'Approval missing or migration plan changed.'
      )

    }

    await backupSkills(records)

    // ====================================
    // CREATE DRAFT SKILLS
    // ====================================

    const results =
      await createMissingSkillDrafts(

        rows,

        {

          list,

          create: async payload =>

            requireSkillResponse(

              await request(

                '/api/admin/skills',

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

              'Create skill draft'

            ),

        }

      )

    // ====================================
    // VERIFY PUBLIC CONTENT PROTECTION
    // ====================================

    const adminRecords = await list()

    const publicRecords =
      await loadSkillCatalogue(

        publicRequest,

        false

      )

    verifyMigratedSkills(

      plans,

      results,

      adminRecords,

      publicRecords

    )

    console.table(results)

    console.log(

      '[PASS] New skill drafts are hidden from public API'

    )

    console.log(

      'Created:',

      results.filter(
        item => item.result === 'DRAFT_CREATED'
      ).length

    )

    console.log(

      'Skipped:',

      results.filter(
        item => item.result !== 'DRAFT_CREATED'
      ).length

    )

    console.log('SKILL MIGRATION COMPLETED')

    console.log('Publishing: NONE')

  } finally {

    await closeLiveAdminSession(session)

  }
}

main().catch(error => {

  console.error(

    'Skill migration stopped:',

    error.name === 'ZodError'

      ? 'Skill payload validation failed.'

      : error.message

  )

  console.error(
    'Review the report before running another migration.'
  )

  process.exitCode = 1

})