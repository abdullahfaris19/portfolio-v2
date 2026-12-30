import {
  mkdtemp,
  writeFile,
} from 'node:fs/promises'

import {
  tmpdir,
} from 'node:os'

import path from 'node:path'

import {
  fileURLToPath,
} from 'node:url'

import {
  buildProjectPlans,
  classifyProjects,
} from './projectMapper.js'

import {
  projectId,
  requireResponse,
  loadAdminProjects,
  approvalFingerprint,
  createMissingDrafts,
} from './projectMigration.js'

import {
  prepareProjectMedia,
  classifyMedia,
  readLocalImage,
  migrateProjectMedia,
} from './projectMediaMigration.js'

const PUBLIC_ROOT = fileURLToPath(
  new URL(
    '../../../frontend/public/',
    import.meta.url
  )
)

const ALLOWED_MODES = [

  '--plan',

  '--dry-run',

  '--apply',

  '--media',

]

// ========================================
// PRINT REPORTS
// ========================================

function printProjects(rows) {

  console.table(

    rows.map(row => ({

      slug: row.plan.slug,

      action: row.action,

      matches: row.matches,

      publication:
        row.record?.publicationStatus ||
        'not-created',

    }))

  )
}

function printMedia(assets) {

  console.table(

    assets.map(asset => ({

      slug: asset.slug,

      target: asset.target,

      path: asset.path,

      status:
        asset.action || asset.status,

    }))

  )
}

// ========================================
// VERIFY MONGODB TARGET AND UNIQUE INDEX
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

      appName: 'portfolio-project-migration-check',

    }

  )

  try {

    await client.connect()

    const database = client.db('portfolio_v2')

    const collection =
      database.collection('projects')

    const indexes =
      await collection.listIndexes().toArray()

    const uniqueSlugIndex = indexes.some(index =>

      index.unique === true &&

      Object.keys(index.key).length === 1 &&

      index.key.slug === 1 &&

      !index.partialFilterExpression &&

      !index.sparse

    )

    if (!uniqueSlugIndex) {
      throw new Error(
        'Unique slug index is missing.'
      )
    }

    const documents = await collection.find(

      {},

      {
        projection: {
          _id: 1,
          slug: 1,
          title: 1,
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

        title: item.title,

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
        'API and MongoDB identities do not match.'
      )
    }

    console.log(
      '[PASS] Development database verified'
    )

    console.log(
      '[PASS] Unique project slug index verified'
    )

    console.log(
      '[PASS] API and MongoDB records match'
    )

  } catch {

    throw new Error(
      'MongoDB verification failed. Check the development connection, project collection and unique slug index.'
    )

  } finally {

    await client.close()

  }
}

// ========================================
// LOCAL BACKUP BEFORE WRITING
// ========================================

async function backupProjects(records) {

  const directory = await mkdtemp(
    path.join(
      tmpdir(),
      'portfolio-project-migration-'
    )
  )

  const filename = path.join(
    directory,
    'projects-backup.json'
  )

  await writeFile(

    filename,

    JSON.stringify(

      {

        createdAt: new Date().toISOString(),

        database: 'portfolio_v2',

        projects: records,

      },

      null,

      2

    ),

    {

      flag: 'wx',

      mode: 0o600,

      encoding: 'utf8',

    }

  )

  console.log(
    '[BACKUP CREATED]',
    filename
  )
}

// ========================================
// MAIN PROGRAM
// ========================================

async function main() {

  const args = process.argv.slice(2)

  if (
    args.length !== 1 ||
    !ALLOWED_MODES.includes(args[0])
  ) {
    throw new Error(
      'Specify --plan, --dry-run, --apply or --media.'
    )
  }

  const mode = args[0]

  console.log(
    '-----------------------------------'
  )

  console.log(
    'Portfolio V2 Project Migration'
  )

  console.log('Mode:', mode)

  console.log(
    'Publishing: DISABLED'
  )

  console.log(
    '-----------------------------------'
  )

  const plans = buildProjectPlans()

  const assets = await prepareProjectMedia(
    plans,
    PUBLIC_ROOT
  )

  console.log(
    'Validated projects:',
    plans.length
  )

  // ======================================
  // OFFLINE PLANNING
  // ======================================

  if (mode === '--plan') {

    console.table(

      plans.map(plan => ({

        slug: plan.slug,

        title: plan.payload.title,

        category: plan.payload.category,

        status: plan.payload.status,

        fingerprint:
          plan.fingerprint.slice(0, 12),

      }))

    )

    printMedia(assets)

    console.log('Database requests: NONE')

    console.log('Database writes: 0')

    console.log('Cloudinary uploads: 0')

    console.log(
      'OFFLINE PLAN PASSED'
    )

    return

  }

  // ======================================
  // LIVE DEVELOPMENT API
  // ======================================

  const { env } =
    await import('../../config/env.js')

  if (
    env.NODE_ENV !== 'development' ||
    env.MONGODB_DB_NAME !== 'portfolio_v2'
  ) {
    throw new Error(
      'Only the portfolio development database is allowed.'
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
        'Expected the local development API.'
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
      loadAdminProjects(request)

    const records = await list()

    await verifyDatabase(
      env,
      records
    )

    const rows = classifyProjects(
      plans,
      records
    )

    const mediaRows = classifyMedia(
      rows,
      assets
    )

    printProjects(rows)

    printMedia(mediaRows)

    const draftApproval =
      approvalFingerprint(
        'apply',
        plans,
        records,
        assets
      )

    const mediaApproval =
      approvalFingerprint(
        'media',
        plans,
        records,
        assets
      )

    // ====================================
    // LIVE DRY RUN
    // ====================================

    if (mode === '--dry-run') {

      console.log(

        'Draft approval SHA256:',

        draftApproval

      )

      console.log(

        'Media approval SHA256:',

        mediaApproval

      )

      console.log('Content database writes: 0')

      console.log('Cloudinary uploads: 0')

      console.log(
        'LIVE DRY RUN PASSED'
      )

      return

    }

    // ====================================
    // REQUIRE EXACT APPROVAL
    // ====================================

    const expectedApproval =
      mode === '--apply'

        ? draftApproval

        : mediaApproval

    if (
      process.env.MIGRATION_APPROVE !==
      expectedApproval
    ) {
      throw new Error(
        'Approval missing or plan changed. Run a new dry run.'
      )
    }

    await backupProjects(records)

    // ====================================
    // CREATE APPROVED DRAFTS
    // ====================================

    if (mode === '--apply') {

      const results =
        await createMissingDrafts(

          rows,

          {

            list,

            create: async payload =>
              requireResponse(

                await request(

                  '/api/admin/projects',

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

                'Create draft project'

              ),

            verifyHidden: async slug => {

              const response =
                await requestJson(

                  baseUrl,

                  `/api/projects/${slug}`

                )

              if (response.status !== 404) {
                throw new Error(
                  'Draft is not hidden from public API.'
                )
              }

            },

          }

        )

      console.table(results)

      console.log(
        'DRAFT MIGRATION COMPLETED'
      )

      console.log(
        'Publishing: NONE'
      )

      return

    }

    // ====================================
    // UPLOAD APPROVED MEDIA
    // ====================================

    const results =
      await migrateProjectMedia(

        rows,

        assets,

        {

          getProject: async id =>
            requireResponse(

              await request(
                `/api/admin/projects/${id}`
              ),

              200,

              'Project verification'

            ),

          getMedia: async id =>
            requireResponse(

              await request(
                `/api/admin/projects/${id}/media`
              ),

              200,

              'Media snapshot'

            ),

          readAsset: relativePath =>
            readLocalImage(
              PUBLIC_ROOT,
              relativePath
            ),

          upload: async ({

            id,

            revision,

            target,

            image,

            alt,

          }) => {

            const form = new FormData()

            form.append(

              'image',

              new Blob(
                [image.bytes],
                { type: image.mime }
              ),

              image.name

            )

            form.append('alt', alt)

            return requireResponse(

              await request(

                `/api/admin/projects/${id}/media/${target}?revision=${revision}`,

                {

                  method: 'POST',

                  body: form,

                }

              ),

              201,

              'Project image upload'

            )

          },

        }

      )

    console.table(results)

    console.log(
      'MEDIA MIGRATION COMPLETED'
    )

    console.log(
      'Publishing: NONE'
    )

  } finally {

    await closeLiveAdminSession(session)

  }
}

main().catch(error => {

  console.error(

    'Migration stopped:',

    error.name === 'ZodError'

      ? 'Project payload validation failed.'

      : error.message

  )

  console.error(

    'Review the migration report before retrying.'

  )

  process.exitCode = 1

})