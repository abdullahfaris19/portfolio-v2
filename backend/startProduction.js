import 'dotenv/config'

import {
  readFileSync,
} from 'node:fs'

import {
  resolveProductionOrigin,
} from '../scripts/productionOrigin.mjs'

try {

  const origin =
    resolveProductionOrigin()

  const metadataFile =
    new URL(
      '../frontend/dist/.production-origin.json',
      import.meta.url
    )

  const metadata =
    JSON.parse(
      readFileSync(
        metadataFile,
        'utf8'
      )
    )

  if (
    metadata.origin !== origin ||
    metadata.apiUrl !== `${origin}/api`
  ) {

    throw new Error(
      'Production build URL does not match the runtime URL.'
    )
  }

  const requiredSettings = [
    'MONGODB_URI',
    'JWT_SECRET',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ]

  for (const name of requiredSettings) {

    if (!process.env[name]?.trim()) {

      throw new Error(
        `Missing production configuration: ${name}`
      )
    }
  }

  // Configure production before importing
  // the original server and environment modules.

  process.env.NODE_ENV =
    'production'

  process.env.CLIENT_URL =
    origin

  process.env.SERVE_FRONTEND =
    'true'

  console.log(
    '\n-----------------------------------'
  )

  console.log(
    'Portfolio V2.0 Production'
  )

  console.log(
    '-----------------------------------'
  )

  console.log(
    'Public URL:',
    origin
  )

  console.log(
    'Frontend: Enabled'
  )

  console.log(
    'Secure authentication: Enabled'
  )

  console.log(
    'Content source: Database API'
  )

  await import('./server.js')

} catch (error) {

  console.error(
    'Production startup failed:',
    error.name
  )

  // Avoid printing configuration values.

  if (
    error.message.startsWith(
      'Missing production configuration:'
    )
  ) {

    console.error(
      error.message
    )

  } else {

    console.error(
      'Check the production build and hosting environment configuration.'
    )
  }

  process.exitCode = 1
}