import {
  open,
  unlink,
  mkdtemp,
  readFile,
  writeFile,
} from 'node:fs/promises'

import { tmpdir } from 'node:os'
import path from 'node:path'

import {
  fingerprint,
} from './inventory.js'

import {
  PUBLICATION_ORDER,
  EXPECTED_TOTAL,
  publicationId,
  publicationApproval,
  createPublicationPlan,
  assertPublicVisibility,
  verifyPublishedRelease,
} from './publicationPlan.js'

import {
  publishApprovedTargets,
  prepareRollback,
  rollbackApproval,
  rollbackApprovedTargets,
  verifyRolledBackRelease,
} from './publicationEngine.js'

const PAGE_SIZE = 50
const MAX_RECORDS = 1000

const LOCK_FILE = path.join(
  tmpdir(),
  'portfolio-v2-publication.lock'
)

const MODES = [
  '--audit',
  '--publish',
  '--verify',
  '--rollback-audit',
  '--rollback',
]

// ========================================
// API RESPONSE VALIDATION
// ========================================

function requireResponse(
  response,
  status,
  operation
) {
  if (
    response?.status !== status ||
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
// LOAD ONE COMPLETE CATALOGUE
// ========================================

async function loadCatalogue(
  request,
  collection,
  admin
) {
  const endpoint = admin
    ? `/api/admin/${collection}`
    : `/api/${collection}`

  const records = []
  const ids = new Set()

  let total = null
  let pages = 1

  for (let page = 1; page <= pages; page++) {
    const data = requireResponse(
      await request(
        `${endpoint}?page=${page}&limit=${PAGE_SIZE}&sort=display-order`
      ),

      200,

      `Load ${collection}`
    )

    // Project API uses "projects".
    // Other content APIs use "items".

    const items = collection === 'projects'
      ? data?.projects
      : data?.items

    const meta = data?.pagination

    if (
      !Array.isArray(items) ||
      meta?.page !== page ||
      meta.limit !== PAGE_SIZE ||
      !Number.isInteger(meta.total) ||
      meta.total < 0 ||
      meta.total > MAX_RECORDS ||
      !Number.isInteger(meta.totalPages) ||
      meta.totalPages < 0
    ) {
      throw new Error(
        `Invalid catalogue response: ${collection}`
      )
    }

    if (
      total !== null &&
      total !== meta.total
    ) {
      throw new Error(
        `Catalogue changed during audit: ${collection}`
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
      items.length !== expectedCount ||
      Math.max(1, meta.totalPages) !== pages
    ) {
      throw new Error(
        `Incomplete catalogue: ${collection}`
      )
    }

    for (const record of items) {
      const id = publicationId(record)

      if (ids.has(id)) {
        throw new Error(
          `Duplicate catalogue ID: ${collection}`
        )
      }

      if (
        admin &&
        !['draft', 'published', 'archived']
          .includes(record.publicationStatus)
      ) {
        throw new Error(
          `Invalid publication state: ${collection}`
        )
      }

      if (
        !admin &&
        record.publicationStatus != null &&
        record.publicationStatus !== 'published'
      ) {
        throw new Error(
          `Non-public record exposed: ${collection}`
        )
      }

      ids.add(id)
      records.push(record)
    }
  }

  return records
}

async function loadCatalogues(
  request,
  admin
) {
  const catalogues = {}

  for (const collection of PUBLICATION_ORDER) {
    catalogues[collection] =
      await loadCatalogue(
        request,
        collection,
        admin
      )
  }

  return catalogues
}

// ========================================
// DIRECT MONGODB VERIFICATION
// ========================================

function databaseIdentities(records) {
  return records.map(record => ({
    id: publicationId(record),

    publicationStatus:
      record.publicationStatus,

    updatedAt:
      record.updatedAt
        ? new Date(record.updatedAt)
            .toISOString()
        : null,
  }))
    .sort(
      (a, b) => a.id.localeCompare(b.id)
    )
}

async function verifyDatabase(
  env,
  catalogues
) {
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
        'portfolio-publication-verification',
    }
  )

  try {
    await client.connect()

    const database = client.db(
      env.MONGODB_DB_NAME
    )

    for (
      const collection of PUBLICATION_ORDER
    ) {
      const records = await database
        .collection(collection)
        .find(
          {},

          {
            projection: {
              _id: 1,

              publicationStatus: 1,

              updatedAt: 1,
            },

            maxTimeMS: 10000,
          }
        )
        .limit(MAX_RECORDS + 1)
        .toArray()

      if (
        records.length > MAX_RECORDS ||
        fingerprint(
          databaseIdentities(records)
        ) !==
        fingerprint(
          databaseIdentities(
            catalogues[collection]
          )
        )
      ) {
        throw new Error(
          'MongoDB and API records differ.'
        )
      }

      console.log(
        `[PASS] MongoDB verified: ${collection}`
      )
    }
  } catch {
    // Do not print MongoDB credentials
    // or connection strings.

    throw new Error(
      'Publication database verification failed.'
    )
  } finally {
    await client.close()
  }
}

// ========================================
// VERIFY EXPLICIT LEGACY MAPPINGS
// ========================================

async function verifyLegacyMappings(plan) {
  const files = {
    experiences:
      '../../../frontend/src/config/experienceContent.js',

    educations:
      '../../../frontend/src/config/educationContent.js',
  }

  for (
    const [collection, filename]
      of Object.entries(files)
  ) {
    const source = await readFile(
      new URL(filename, import.meta.url),

      'utf8'
    )

    for (const item of plan.targets) {
      if (item.collection !== collection) {
        continue
      }

      const pattern = new RegExp(
        `^\\s*['"]${item.id}['"]\\s*:\\s*['"]${item.sourceId}['"]\\s*,?\\s*$`,

        'm'
      )

      if (!pattern.test(source)) {
        throw new Error(
          `Missing verified legacy mapping: ${item.sourceId}`
        )
      }
    }

    console.log(
      `[PASS] Legacy mappings verified: ${collection}`
    )
  }
}

// ========================================
// PRE-PUBLICATION REPORT
// ========================================

function printPlan(plan) {
  console.table(
    plan.targets.map(item => ({
      collection: item.collection,

      source: item.sourceId,

      id: item.id,

      label: item.label,

      status:
        item.record.publicationStatus,

      proficiency:
        item.collection === 'skills'
          ? item.record.level
          : '',
    }))
  )

  console.table(
    plan.targets
      .filter(
        item => item.collection === 'projects'
      )
      .map(item => ({
        project: item.sourceId,

        featured:
          item.record.featured,

        caseStudy:
          item.record.caseStudy?.overview
            ? 'AVAILABLE'
            : 'MISSING',

        cover:
          item.record.coverImage?.url
            ? 'AVAILABLE'
            : 'NOT UPLOADED',

        galleryImages:
          item.record.gallery?.length ?? 0,
      }))
  )

  console.log(
    'Approved release targets:',
    plan.targets.length
  )
}

// ========================================
// PRIVATE RELEASE DIRECTORY
// ========================================

async function savePlan(plan) {
  const directory = await mkdtemp(
    path.join(
      tmpdir(),
      'portfolio-publication-'
    )
  )

  const filename = path.join(
    directory,
    'release-plan.json'
  )

  await writeFile(
    filename,
    JSON.stringify(plan, null, 2),
    {
      encoding: 'utf8',
      flag: 'wx',
      mode: 0o600,
    }
  )

  return directory
}

function getReleaseDirectory() {
  const raw =
    process.env.PORTFOLIO_PUBLICATION_DIR

  if (!raw) {
    throw new Error(
      'Publication release directory is required.'
    )
  }

  const directory = path.resolve(raw)

  const relative = path.relative(
    tmpdir(),
    directory
  )

  if (
    !/^portfolio-publication-[^\\/]+$/
      .test(relative) ||
    path.isAbsolute(relative)
  ) {
    throw new Error(
      'Expected a saved local publication release directory.'
    )
  }

  return directory
}

async function loadPlan(directory) {
  const plan = JSON.parse(
    await readFile(
      path.join(
        directory,
        'release-plan.json'
      ),

      'utf8'
    )
  )

  if (
    plan.version !== 1 ||
    plan.database !== 'portfolio_v2'
  ) {
    throw new Error(
      'Invalid publication release plan.'
    )
  }

  // Reconstruct the expected plan from the
  // original backup to check its consistency.

  const baselinePublic = {}

  for (
    const collection of PUBLICATION_ORDER
  ) {
    baselinePublic[collection] =
      plan.backup[collection].filter(
        item =>
          item.publicationStatus === 'published'
      )
  }

  const reconstructed =
    createPublicationPlan(
      plan.backup,
      baselinePublic
    )

  if (
    publicationApproval(plan) !==
    publicationApproval(reconstructed)
  ) {
    throw new Error(
      'Saved release plan is inconsistent.'
    )
  }

  return plan
}

// ========================================
// DURABLE PUBLICATION JOURNAL
// ========================================

function journalPath(directory) {
  return path.join(
    directory,
    'publication-journal.ndjson'
  )
}

async function startJournal(
  directory,
  plan
) {
  const file = await open(
    journalPath(directory),
    'wx',
    0o600
  )

  try {
    await file.writeFile(
      JSON.stringify({
        kind: 'release-start',

        releaseHash:
          publicationApproval(plan),

        at: new Date().toISOString(),
      }) + '\n'
    )

    await file.sync()
  } finally {
    await file.close()
  }
}

async function appendJournal(
  directory,
  event
) {
  const file = await open(
    journalPath(directory),
    'a',
    0o600
  )

  try {
    await file.writeFile(
      JSON.stringify({
        ...event,

        at: new Date().toISOString(),
      }) + '\n'
    )

    // Persist the journal before continuing.

    await file.sync()
  } finally {
    await file.close()
  }
}

async function loadJournal(
  directory,
  plan
) {
  const source = await readFile(
    journalPath(directory),

    'utf8'
  )

  const entries = source
    .split(/\r?\n/)
    .filter(Boolean)
    .map(line => JSON.parse(line))

  const header = entries.shift()

  if (
    header?.kind !== 'release-start' ||
    header.releaseHash !==
      publicationApproval(plan)
  ) {
    throw new Error(
      'Journal does not match the release plan.'
    )
  }

  return entries
}

// ========================================
// PUBLIC PROJECT VERIFICATION
// ========================================

async function verifyPublicProjects(
  plan,
  publicRequest,
  adminCatalogues
) {
  for (const item of plan.targets) {
    if (item.collection !== 'projects') {
      continue
    }

    const record = requireResponse(
      await publicRequest(
        `/api/projects/${item.sourceId}`
      ),

      200,

      'Verify public project case study'
    )

    if (
      publicationId(record) !== item.id ||
      record.slug !== item.sourceId ||
      !record.caseStudy?.overview
    ) {
      throw new Error(
        `Public case study mismatch: ${item.sourceId}`
      )
    }

    console.log(
      '[PASS] Public case study:',
      item.sourceId
    )
  }

  const featured = requireResponse(
    await publicRequest(
      '/api/projects/featured?limit=12'
    ),

    200,

    'Verify featured projects'
  )

  const expected = adminCatalogues.projects
    .filter(
      record =>
        record.publicationStatus === 'published' &&
        record.featured === true
    )
    .slice(0, 12)
    .map(publicationId)

  if (
    !Array.isArray(featured) ||
    fingerprint(featured.map(publicationId)) !==
      fingerprint(expected)
  ) {
    throw new Error(
      'Featured project verification failed.'
    )
  }

  console.log(
    '[PASS] Featured projects verified'
  )
}

// ========================================
// REPORT ROLLBACK ACTIONS
// ========================================

function printRollback(rows) {
  console.table(
    rows.map(row => ({
      collection: row.target.collection,

      source: row.target.sourceId,

      id: row.target.id,

      action: row.action,
    }))
  )
}

// ========================================
// MAIN PUBLICATION RUNNER
// ========================================

async function main() {
  const args = process.argv.slice(2)

  if (
    args.length !== 1 ||
    !MODES.includes(args[0])
  ) {
    throw new Error(
      'Specify --audit, --publish, --verify, --rollback-audit or --rollback.'
    )
  }

  const mode = args[0]

  console.log('-----------------------------------')
  console.log('Portfolio V2 Content Publication')
  console.log('Mode:', mode)
  console.log('-----------------------------------')

  const { env } = await import(
    '../../config/env.js'
  )

  if (
    env.NODE_ENV !== 'development' ||
    env.MONGODB_DB_NAME !== 'portfolio_v2' ||
    !env.MONGODB_URI
  ) {
    throw new Error(
      'Only the configured development database is allowed.'
    )
  }

  const {
    requestJson,

    createLiveAdminSession,

    closeLiveAdminSession,
  } = await import('../adminSession.js')

  const baseUrl =
    `http://127.0.0.1:${env.PORT}`

  let session
  let lock

  try {
    if (
      mode === '--publish' ||
      mode === '--rollback'
    ) {
      lock = await open(
        LOCK_FILE,
        'wx',
        0o600
      ).catch(() => {
        throw new Error(
          'A publication operation is already running, or a stale lock remains.'
        )
      })
    }

    const health = requireResponse(
      await requestJson(
        baseUrl,
        '/api/health'
      ),

      200,

      'Local API health'
    )

    if (
      health.environment !== 'development'
    ) {
      throw new Error(
        'Expected a local development API.'
      )
    }

    const readiness = requireResponse(
      await requestJson(
        baseUrl,
        '/api/health/ready'
      ),

      200,

      'Database readiness'
    )

    if (
      readiness.database?.reachable !== true
    ) {
      throw new Error(
        'MongoDB is not ready.'
      )
    }

    session =
      await createLiveAdminSession(baseUrl)

    console.log(
      '[PASS] Administrator session established'
    )

    const adminRequest = (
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

    const readCurrent = async () => {
      const admin = await loadCatalogues(
        adminRequest,
        true
      )

      await verifyDatabase(
        env,
        admin
      )

      const publicContent =
        await loadCatalogues(
          publicRequest,
          false
        )

      assertPublicVisibility(
        admin,
        publicContent
      )

      return {
        admin,
        publicContent,
      }
    }

    const current = await readCurrent()

    // ====================================
    // AUDIT AND BACKUP ONLY
    // ====================================

    if (mode === '--audit') {
      const plan = createPublicationPlan(
        current.admin,

        current.publicContent
      )

      await verifyLegacyMappings(plan)

      printPlan(plan)

      const directory =
        await savePlan(plan)

      console.log(
        'Publication plan directory:',
        directory
      )

      console.log(
        'Publication approval SHA256:',
        publicationApproval(plan)
      )

      console.log(
        'Content database writes: 0'
      )

      console.log(
        'PRE-PUBLICATION AUDIT PASSED'
      )

      return
    }

    const directory =
      getReleaseDirectory()

    const plan = await loadPlan(
      directory
    )

    const io = {
      read: async item =>
        requireResponse(
          await adminRequest(
            `/api/admin/${item.collection}/${item.id}`
          ),

          200,

          'Read release record'
        ),

      change: async (item, action) => {
        if (
          !['publish', 'draft'].includes(action)
        ) {
          throw new Error(
            'Unsupported publication action.'
          )
        }

        return requireResponse(
          await adminRequest(
            `/api/admin/${item.collection}/${item.id}/${action}`,

            {
              method: 'PATCH',
            }
          ),

          200,

          `${action} ${item.sourceId}`
        )
      },

      journal: event =>
        appendJournal(
          directory,
          event
        ),
    }

    // ====================================
    // APPROVED PUBLICATION
    // ====================================

    if (mode === '--publish') {
      await verifyLegacyMappings(plan)

      const freshPlan =
        createPublicationPlan(
          current.admin,
          current.publicContent
        )

      const savedHash =
        publicationApproval(plan)

      if (
        savedHash !==
          publicationApproval(freshPlan) ||
        process.env.PUBLICATION_APPROVE !==
          savedHash
      ) {
        throw new Error(
          'Publication approval is missing or the release plan changed.'
        )
      }

      // Journal must not already exist.
      // Never repeat a partially completed
      // release blindly.

      await startJournal(
        directory,
        plan
      )

      const results =
        await publishApprovedTargets(
          plan,
          io
        )

      if (
        results.length !== EXPECTED_TOTAL
      ) {
        throw new Error(
          'Publication results are incomplete.'
        )
      }

      const after = await readCurrent()

      verifyPublishedRelease(
        plan,
        after.admin,
        after.publicContent
      )

      await verifyPublicProjects(
        plan,
        publicRequest,
        after.admin
      )

      console.table(results)

      console.log(
        'Published:',
        results.length
      )

      console.log(
        'CONTENT PUBLICATION COMPLETED'
      )

      return
    }

    // ====================================
    // READ-ONLY POST-PUBLICATION CHECK
    // ====================================

    if (mode === '--verify') {
      await verifyLegacyMappings(plan)

      verifyPublishedRelease(
        plan,
        current.admin,
        current.publicContent
      )

      await verifyPublicProjects(
        plan,
        publicRequest,
        current.admin
      )

      console.log(
        'Verified published records:',
        plan.targets.length
      )

      console.log(
        'Content database writes: 0'
      )

      console.log(
        'PUBLICATION VERIFICATION PASSED'
      )

      return
    }

    // ====================================
    // ROLLBACK AUDIT
    // ====================================

    const events = await loadJournal(
      directory,
      plan
    )

    const rows = prepareRollback(
      plan,
      events,
      current.admin
    )

    printRollback(rows)

    if (
      rows.some(
        row => row.action.startsWith('REVIEW_')
      )
    ) {
      throw new Error(
        'Rollback stopped: one or more records require manual review.'
      )
    }

    const approval = rollbackApproval(
      plan,
      events,
      rows
    )

    if (mode === '--rollback-audit') {
      console.log(
        'Records to return to draft:',

        rows.filter(
          row =>
            row.action === 'RETURN_TO_DRAFT'
        ).length
      )

      console.log(
        'Rollback approval SHA256:',
        approval
      )

      console.log(
        'Content database writes: 0'
      )

      console.log(
        'ROLLBACK AUDIT PASSED'
      )

      return
    }

    // ====================================
    // APPROVED ROLLBACK
    // ====================================

    if (
      process.env.ROLLBACK_APPROVE !== approval
    ) {
      throw new Error(
        'Rollback approval is missing or state changed.'
      )
    }

    const results =
      await rollbackApprovedTargets(
        rows,
        io
      )

    const after = await readCurrent()

    verifyRolledBackRelease(
      plan,
      after.admin,
      after.publicContent
    )

    console.table(results)

    console.log(
      'PUBLICATION ROLLBACK COMPLETED'
    )

  } finally {
    try {
      await closeLiveAdminSession(
        session
      )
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
    'Publication operation stopped:',

    error.name === 'ZodError'
      ? 'Content validation failed.'
      : error.message
  )

  console.error(
    'Do not repeat an interrupted publication blindly. Retain the release directory and review the journal.'
  )

  process.exitCode = 1
})