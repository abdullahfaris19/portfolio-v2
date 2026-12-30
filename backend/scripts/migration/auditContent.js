import {
  fileURLToPath,
} from 'node:url'

import {
  projects,
} from '../../../frontend/src/data/projects.js'

import {
  getCaseStudy,
} from '../../../frontend/src/data/caseStudies.js'

import {
  technologies,
} from '../../../frontend/src/data/technologies.js'

import {
  experiences,
} from '../../../frontend/src/data/experience.js'

import {
  education,
  qualifications,
} from '../../../frontend/src/data/education.js'

import {
  COLLECTIONS,
  buildInventory,
  planMigration,
} from './inventory.js'

import {
  inspectMedia,
} from './mediaAudit.js'

import {
  MigrationAuditError,
  readDatabaseSnapshot,
} from './readDatabase.js'

// ======================================
// FRONTEND PUBLIC DIRECTORY
// ======================================

const publicRoot =
  fileURLToPath(

    new URL(

      '../../../frontend/public/',

      import.meta.url
    )
  )

// ======================================
// MEDIA REPORT
// ======================================

async function auditMedia(references) {

  const results = []

  for (const reference of references) {

    const status =
      await inspectMedia(

        reference.value,

        publicRoot
      )

    // Never print full remote URLs.
    // They could contain private URL parameters.

    const localPath =
      typeof reference.value === 'string'

      && !/^[a-z][a-z0-9+.-]*:/i.test(
        reference.value
      )

      && status !== 'UNSAFE_LOCAL_PATH'

        ? reference.value

        : '(not displayed)'

    results.push({

      project: reference.sourceKey,

      role: reference.role,

      path: localPath,

      status,
    })
  }

  return results
}

// ======================================
// PRINT RECORDS
// ======================================

function printRecords(plan) {

  for (const collection of COLLECTIONS) {

    console.log(`\n${collection.toUpperCase()}`)

    console.table(

      plan

        .filter(
          row => row.collection === collection
        )

        .map(row => ({

          source: row.sourceKey,

          title: row.title,

          status: row.status,

          matches: row.matches.length,

          fingerprint:
            row.fingerprint.slice(0, 12),
        }))
    )
  }

  console.log('\nREVIEW DETAILS')

  for (const row of plan) {

    if (

      !row.blockers.length

      && !row.warnings.length

      && !row.matches.length

    ) {

      continue
    }

    console.log(`\n${row.sourceKey}`)

    for (const blocker of row.blockers) {

      console.log(`  [BLOCKER] ${blocker}`)
    }

    for (const warning of row.warnings) {

      console.log(`  [REVIEW] ${warning}`)
    }

    for (const match of row.matches) {

      console.log(
        `  [MATCH] ID: ${match.id} | Status: ${match.status}`
      )
    }
  }
}

// ======================================
// MAIN AUDIT
// ======================================

async function main() {

  const args =
    process.argv.slice(2)

  if (

    args.length !== 1

    || !['--offline', '--database'].includes(args[0])

  ) {

    throw new MigrationAuditError(
      'Use --offline or --database. Write mode is not implemented.'
    )
  }

  const databaseMode =
    args[0] === '--database'

  console.log('\n========================================')
  console.log('Portfolio V2.0 — Content Migration Audit')
  console.log('========================================')

  console.log(
    'Mode:',
    databaseMode
      ? 'DATABASE DRY RUN'
      : 'OFFLINE STATIC AUDIT'
  )

  console.log('Database writes: DISABLED')
  console.log('Cloudinary uploads: DISABLED')
  console.log('Publishing: DISABLED')

  // ====================================
  // STATIC CONTENT
  // ====================================

  const inventory =
    buildInventory({

      projects,

      technologies,

      experiences,

      education,

      qualifications,

      getCaseStudy,
    })

  console.log('\nSTATIC CONTENT INVENTORY')

  console.table(inventory.counts)

  console.log(
    'Primary content records:',
    inventory.records.length
  )

  // ====================================
  // OPTIONAL DATABASE READ
  // ====================================

  let snapshot = null

  if (databaseMode) {

    snapshot =
      await readDatabaseSnapshot({

        uri:
          process.env.MIGRATION_READONLY_URI,

        dbName:
          process.env.MIGRATION_DB_NAME,
      })

    console.log('\nDATABASE INVENTORY')

    console.table(

      COLLECTIONS.map(collection => ({

        collection,

        records:
          snapshot[collection].length,
      }))
    )
  }

  // ====================================
  // DUPLICATE DETECTION
  // ====================================

  const plan =
    planMigration(
      inventory,
      snapshot
    )

  printRecords(plan)

  // ====================================
  // QUALIFICATION RELATIONSHIP ISSUES
  // ====================================

  if (inventory.issues.length > 0) {

    console.log('\nINVENTORY ISSUES')

    for (const issue of inventory.issues) {

      console.log(`  [REVIEW] ${issue}`)
    }
  }

  // ====================================
  // MEDIA AUDIT
  // ====================================

  console.log('\nMEDIA AUDIT')

  const media =
    await auditMedia(inventory.media)

  console.table(media)

  // ====================================
  // SUMMARY
  // ====================================

  const summary = {}

  for (const row of plan) {

    summary[row.status] =
      (summary[row.status] || 0) + 1
  }

  console.log('\nMIGRATION SUMMARY')

  console.table(summary)

  console.log(
    'Media references:',
    media.length
  )

  console.log('Database records modified: 0')
  console.log('Images uploaded: 0')
  console.log('Records published: 0')

  console.log('\n========================================')
  console.log('AUDIT COMPLETED — REVIEW REQUIRED')
  console.log('========================================')
}

main().catch(error => {

  console.error('\nMigration audit failed.')

  console.error('Error type:', error.name)

  if (error instanceof MigrationAuditError) {

    console.error(error.message)
  }

  // Do not print connection strings,
  // raw driver errors or credentials.

  process.exitCode = 1
})