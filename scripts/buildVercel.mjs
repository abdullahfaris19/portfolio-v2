import { spawnSync } from 'node:child_process'

import {
  readFileSync,
  writeFileSync,
  mkdirSync,
} from 'node:fs'

import { createHash } from 'node:crypto'

import {
  fileURLToPath,
} from 'node:url'

import { join } from 'node:path'

import {
  resolveVercelOrigin,
  assertProductionDeployment,
} from './vercelOrigin.mjs'


const frontendDirectory =
  fileURLToPath(
    new URL('../frontend/', import.meta.url)
  )

const distDirectory =
  join(frontendDirectory, 'dist')

const viteExecutable =
  join(
    frontendDirectory,
    'node_modules',
    'vite',
    'bin',
    'vite.js'
  )


// ========================================
// PRODUCTION ENVIRONMENT
// ========================================

assertProductionDeployment()

const origin = resolveVercelOrigin()

const buildEnvironment = {
  ...process.env,

  NODE_ENV: 'production',

  VITE_API_URL: `${origin}/api`,

  VITE_PUBLIC_PROJECTS_SOURCE: 'api',

  VITE_PUBLIC_SKILLS_SOURCE: 'api',

  VITE_PUBLIC_EXPERIENCES_SOURCE: 'api',

  VITE_PUBLIC_EDUCATIONS_SOURCE: 'api',
}


console.log('-----------------------------------')
console.log('Portfolio V2 — Vercel Build')
console.log('-----------------------------------')
console.log('Origin:', origin)
console.log('API:', buildEnvironment.VITE_API_URL)
console.log('Projects: API')
console.log('Skills: API')
console.log('Experience: API')
console.log('Education: API')
console.log('-----------------------------------')


// ========================================
// BUILD REACT
// ========================================

const result = spawnSync(
  process.execPath,

  [
    viteExecutable,
    'build',
    '--base=/',
  ],

  {
    cwd: frontendDirectory,

    env: buildEnvironment,

    stdio: 'inherit',
  }
)

if (result.error) {
  throw result.error
}

if (result.status !== 0) {
  process.exit(result.status || 1)
}


// ========================================
// CSP-COMPATIBLE INLINE SCRIPT HANDLING
// ========================================

// Preserve your existing inline theme bootstrap
// without permitting unsafe inline JavaScript.

const indexPath =
  join(distDirectory, 'index.html')

const assetsDirectory =
  join(distDirectory, 'assets')

mkdirSync(assetsDirectory, {
  recursive: true,
})

let externalizedScripts = 0

const originalHtml =
  readFileSync(indexPath, 'utf8')

const updatedHtml = originalHtml.replace(
  /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,

  (original, attributes, body) => {
    if (
      /\bsrc\s*=/i.test(attributes) ||
      !body.trim()
    ) {
      return original
    }

    const typeMatch = attributes.match(
      /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
    )

    const type = (
      typeMatch?.[1] ||
      typeMatch?.[2] ||
      typeMatch?.[3] ||
      ''
    ).toLowerCase()

    // Structured data is not executable.
    if (
      type === 'application/ld+json' ||
      type === 'application/json'
    ) {
      return original
    }

    if (
      type &&
      type !== 'text/javascript' &&
      type !== 'application/javascript'
    ) {
      throw new Error(
        'Unexpected inline script type. Review the production HTML.'
      )
    }

    const fingerprint = createHash('sha256')
      .update(body)
      .digest('hex')
      .slice(0, 16)

    const filename =
      `portfolio-bootstrap-${fingerprint}.js`

    writeFileSync(
      join(assetsDirectory, filename),
      body,
      'utf8'
    )

    externalizedScripts += 1

    return (
      `<script${attributes} ` +
      `src="/assets/${filename}"></script>`
    )
  }
)

writeFileSync(
  indexPath,
  updatedHtml,
  'utf8'
)

console.log(
  'Externalized inline scripts:',
  externalizedScripts
)

console.log('-----------------------------------')
console.log('VERCEL BUILD COMPLETED')
console.log('-----------------------------------')