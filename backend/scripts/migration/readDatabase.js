import {
  COLLECTIONS,
} from './inventory.js'

// ======================================
// DATABASE FIELD ALLOWLIST
// ======================================

const PROJECTIONS = {

  projects: {
    _id: 1,
    slug: 1,
    title: 1,
    publicationStatus: 1,
  },

  skills: {
    _id: 1,
    slug: 1,
    name: 1,
    publicationStatus: 1,
  },

  experiences: {
    _id: 1,
    company: 1,
    role: 1,
    startDate: 1,
    publicationStatus: 1,
  },

  educations: {
    _id: 1,
    institution: 1,
    qualification: 1,
    publicationStatus: 1,
  },
}

// ======================================
// AUDIT ERROR
// ======================================

export class MigrationAuditError extends Error {

  constructor(message) {

    super(message)

    this.name = 'MigrationAuditError'
  }
}

// ======================================
// NATIVE MONGODB CLIENT
// ======================================

async function defaultClientFactory(uri) {

  const {
    default: mongoose,
  } = await import('mongoose')

  return new mongoose.mongo.MongoClient(

    uri,

    {

      serverSelectionTimeoutMS: 10000,

      maxPoolSize: 2,

      appName: 'portfolio-v2-read-only-audit',

      tls: true,

      retryWrites: false,
    }
  )
}

// ======================================
// READ DATABASE CONTENT IDENTITIES
// ======================================

export async function readDatabaseSnapshot({

  uri,

  dbName,

  clientFactory = defaultClientFactory,

  maxRecords = 5000,

}) {

  if (

    typeof uri !== 'string'

    || !/^mongodb(\+srv)?:\/\//.test(uri)

  ) {

    throw new MigrationAuditError(
      'A separate read-only MongoDB URI is required.'
    )
  }

  if (dbName !== 'portfolio_v2') {

    throw new MigrationAuditError(
      'Explicit development database name portfolio_v2 is required.'
    )
  }

  const client =
    await clientFactory(uri)

  try {

    await client.connect()

    const db =
      client.db(dbName)

    const snapshot = {}

    for (const collection of COLLECTIONS) {

      const records =
        await db.collection(collection)

          .find(

            {},

            {

              projection:
                PROJECTIONS[collection],

              maxTimeMS: 10000,
            }
          )

          .limit(maxRecords + 1)

          .toArray()

      if (records.length > maxRecords) {

        throw new MigrationAuditError(
          `Audit limit exceeded for ${collection}.`
        )
      }

      snapshot[collection] =
        records
    }

    return snapshot

  } finally {

    await client.close()
  }
}