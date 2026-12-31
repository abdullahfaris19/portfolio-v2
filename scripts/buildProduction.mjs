import {
  spawnSync,
} from 'node:child_process'

import {
  existsSync,
  writeFileSync,
} from 'node:fs'

import {
  resolve,
} from 'node:path'

import {
  fileURLToPath,
} from 'node:url'

import {
  resolveProductionOrigin,
} from './productionOrigin.mjs'

const projectRoot = fileURLToPath(
  new URL('../', import.meta.url)
)

try {

  const origin =
    resolveProductionOrigin()

  const npmCli =
    process.env.npm_execpath

  if (!npmCli) {

    throw new Error(
      'Run this script using npm run build:production.'
    )
  }

  console.log(
    '\n-----------------------------------'
  )

  console.log(
    'Portfolio V2 Production Build'
  )

  console.log(
    '-----------------------------------'
  )

  console.log(
    'Public origin:',
    origin
  )

  console.log(
    'API:',
    `${origin}/api`
  )

  console.log(
    'Content source: MongoDB API'
  )

  const result = spawnSync(
    process.execPath,

    [
      npmCli,
      'run',
      'build',
      '--prefix',
      'frontend',
    ],

    {
      cwd: projectRoot,

      stdio: 'inherit',

      env: {
        ...process.env,

        NODE_ENV: 'production',

        VITE_API_URL:
          `${origin}/api`,

        VITE_PUBLIC_PROJECTS_SOURCE:
          'api',

        VITE_PUBLIC_SKILLS_SOURCE:
          'api',

        VITE_PUBLIC_EXPERIENCES_SOURCE:
          'api',

        VITE_PUBLIC_EDUCATIONS_SOURCE:
          'api',
      },
    }
  )

  if (
    result.error ||
    result.status !== 0
  ) {

    throw new Error(
      'Frontend production build failed.'
    )
  }

  const distDirectory =
    resolve(
      projectRoot,
      'frontend',
      'dist'
    )

  const indexFile =
    resolve(
      distDirectory,
      'index.html'
    )

  if (!existsSync(indexFile)) {

    throw new Error(
      'Production index.html was not generated.'
    )
  }

  // Record the origin used to build the application.
  // This contains public information only.

  const metadata = {
    origin,
    apiUrl: `${origin}/api`,
    contentSource: 'api',
  }

  writeFileSync(
    resolve(
      distDirectory,
      '.production-origin.json'
    ),

    JSON.stringify(
      metadata,
      null,
      2
    ),

    'utf8'
  )

  console.log(
    '\nPRODUCTION BUILD PASSED'
  )

} catch (error) {

  console.error(
    'Production build failed:',
    error.message
  )

  process.exitCode = 1
}