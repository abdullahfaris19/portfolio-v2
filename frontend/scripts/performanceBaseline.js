import {
  readFile,
  readdir,
  mkdir,
  writeFile,
} from 'node:fs/promises'

import {
  dirname,
  resolve,
  relative,
  sep,
} from 'node:path'

import {
  fileURLToPath,
  pathToFileURL,
} from 'node:url'

import {
  gzipSync,
} from 'node:zlib'

import process from 'node:process'

// ========================================
// CONFIGURATION
// ========================================

const frontendRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..'
)

const distDirectory = resolve(
  frontendRoot,
  'dist'
)

const CHUNK_WARNING_BYTES = 500_000

const CODE_FILE = /\.(?:m?js|css)$/i

const lighthousePages = Object.freeze({
  home: '/',
  projects: '/projects',
  about: '/about',
  'case-study': '/projects/velora-coffee',
})

// ========================================
// ENTRY GRAPH ANALYSIS
// ========================================

export function collectStaticEntryFiles(manifest) {
  const visited = new Set()

  const files = new Set()

  const entries = Object.entries(manifest)
    .filter(([, chunk]) => chunk.isEntry)

  if (entries.length === 0) {
    throw new Error(
      'Build manifest contains no entry points.'
    )
  }

  function addFile(file) {
    if (
      typeof file === 'string' &&
      CODE_FILE.test(file)
    ) {
      files.add(file)
    }
  }

  function visit(key) {
    if (visited.has(key)) {
      return
    }

    if (!Object.hasOwn(manifest, key)) {
      throw new Error(
        `Missing manifest dependency: ${key}`
      )
    }

    visited.add(key)

    const chunk = manifest[key]

    addFile(chunk.file)

    for (const cssFile of chunk.css || []) {
      addFile(cssFile)
    }

    // Follow only static imports.
    for (const dependency of chunk.imports || []) {
      visit(dependency)
    }

    // Do not follow dynamicImports here.
  }

  for (const [key] of entries) {
    visit(key)
  }

  return files
}

// ========================================
// RECURSIVE BUILD FILE DISCOVERY
// ========================================

async function walkCodeFiles(
  directory,
  root = directory
) {
  const entries = await readdir(
    directory,
    {
      withFileTypes: true,
    }
  )

  const results = []

  for (const entry of entries) {
    const fullPath = resolve(
      directory,
      entry.name
    )

    if (entry.isDirectory()) {
      results.push(
        ...await walkCodeFiles(fullPath, root)
      )

      continue
    }

    if (
      entry.isFile() &&
      CODE_FILE.test(entry.name)
    ) {
      results.push({
        absolutePath: fullPath,

        file: relative(root, fullPath)
          .split(sep)
          .join('/'),
      })
    }
  }

  return results
}

// ========================================
// SIZE FORMATTING
// ========================================

function toKB(bytes) {
  return Number(
    (bytes / 1000).toFixed(2)
  )
}

function summarizeSizes(files) {
  const rawBytes = files.reduce(
    (total, file) => total + file.rawBytes,
    0
  )

  const gzipBytes = files.reduce(
    (total, file) => total + file.gzipBytes,
    0
  )

  return {
    files: files.length,
    rawBytes,
    gzipBytes,
    rawKB: toKB(rawBytes),
    gzipKB: toKB(gzipBytes),
  }
}

// ========================================
// BUNDLE ANALYSIS
// ========================================

export async function analyzeBundle(
  directory = distDirectory
) {
  const manifestPath = resolve(
    directory,
    '.vite',
    'manifest.json'
  )

  const manifest = JSON.parse(
    await readFile(manifestPath, 'utf8')
  )

  const initialFiles =
    collectStaticEntryFiles(manifest)

  const discoveredFiles =
    await walkCodeFiles(directory)

  const files = []

  for (const item of discoveredFiles) {
    const buffer = await readFile(
      item.absolutePath
    )

    const compressed = gzipSync(buffer)

    const type = item.file.endsWith('.css')
      ? 'CSS'
      : 'JavaScript'

    files.push({
      file: item.file,

      type,

      initial: initialFiles.has(item.file),

      rawBytes: buffer.length,

      gzipBytes: compressed.length,

      rawKB: toKB(buffer.length),

      gzipKB: toKB(compressed.length),
    })
  }

  const availableFiles = new Set(
    files.map(file => file.file)
  )

  for (const file of initialFiles) {
    if (!availableFiles.has(file)) {
      throw new Error(
        `Build file referenced by manifest is missing: ${file}`
      )
    }
  }

  files.sort(
    (a, b) => b.rawBytes - a.rawBytes
  )

  const javascript = files.filter(
    file => file.type === 'JavaScript'
  )

  const css = files.filter(
    file => file.type === 'CSS'
  )

  const initial = files.filter(
    file => file.initial
  )

  const initialJavaScript = javascript.filter(
    file => file.initial
  )

  const initialCSS = css.filter(
    file => file.initial
  )

  const outsideInitial = files.filter(
    file => !file.initial
  )

  const largeChunks = javascript.filter(
    file => file.rawBytes > CHUNK_WARNING_BYTES
  )

  return {
    schemaVersion: 1,

    generatedAt: new Date().toISOString(),

    nodeVersion: process.version,

    chunkWarningBytes: CHUNK_WARNING_BYTES,

    summary: {
      total: summarizeSizes(files),

      javascript:
        summarizeSizes(javascript),

      css:
        summarizeSizes(css),

      initial:
        summarizeSizes(initial),

      initialJavaScript:
        summarizeSizes(initialJavaScript),

      initialCSS:
        summarizeSizes(initialCSS),

      outsideInitial:
        summarizeSizes(outsideInitial),

      largeJavaScriptChunks:
        largeChunks.length,
    },

    largeChunks,

    files,
  }
}

// ========================================
// LIGHTHOUSE METRICS
// ========================================

export function median(values) {
  if (
    !Array.isArray(values) ||
    values.length === 0 ||
    !values.every(Number.isFinite)
  ) {
    throw new Error(
      'Median requires valid numeric values.'
    )
  }

  const sorted = [...values]
    .sort((a, b) => a - b)

  const middle =
    Math.floor(sorted.length / 2)

  if (sorted.length % 2 === 1) {
    return sorted[middle]
  }

  return (
    sorted[middle - 1] +
    sorted[middle]
  ) / 2
}

function normalizeRoute(value) {
  const url = new URL(value)

  if (
    url.origin !== 'http://localhost:5173'
  ) {
    throw new Error(
      'Expected local production preview URL.'
    )
  }

  return url.hash.slice(1)
    || url.pathname
}

function readScore(report, category) {
  const score =
    report.categories?.[category]?.score

  if (
    !Number.isFinite(score) ||
    score < 0 ||
    score > 1
  ) {
    throw new Error(
      `Invalid Lighthouse category: ${category}`
    )
  }

  return Math.round(score * 100)
}

function readMetric(report, auditName) {
  const value =
    report.audits?.[auditName]?.numericValue

  if (
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new Error(
      `Invalid Lighthouse metric: ${auditName}`
    )
  }

  return value
}

export function extractLighthouseMetrics(
  report,
  page,
  device
) {
  if (report.runtimeError) {
    throw new Error(
      'Lighthouse reported a runtime error.'
    )
  }

  if (
    !Object.hasOwn(lighthousePages, page)
  ) {
    throw new Error(
      `Unknown Lighthouse page: ${page}`
    )
  }

  if (
    report.configSettings?.formFactor !== device
  ) {
    throw new Error(
      `Expected a ${device} Lighthouse report.`
    )
  }

  const expectedRoute =
    lighthousePages[page]

  const requestedRoute = normalizeRoute(
    report.requestedUrl
  )

  const displayedRoute = normalizeRoute(
    report.finalDisplayedUrl ||
    report.finalUrl ||
    report.requestedUrl
  )

  if (
    requestedRoute !== expectedRoute ||
    displayedRoute !== expectedRoute
  ) {
    throw new Error(
      `Lighthouse audited the wrong page: ${page}`
    )
  }

  if (
    typeof report.lighthouseVersion !== 'string'
  ) {
    throw new Error(
      'Missing Lighthouse version.'
    )
  }

  return {
    lighthouseVersion:
      report.lighthouseVersion,

    performance:
      readScore(report, 'performance'),

    accessibility:
      readScore(report, 'accessibility'),

    bestPractices:
      readScore(report, 'best-practices'),

    seo:
      readScore(report, 'seo'),

    fcpMs:
      readMetric(report, 'first-contentful-paint'),

    lcpMs:
      readMetric(report, 'largest-contentful-paint'),

    tbtMs:
      readMetric(report, 'total-blocking-time'),

    cls:
      readMetric(report, 'cumulative-layout-shift'),

    speedIndexMs:
      readMetric(report, 'speed-index'),
  }
}

// ========================================
// LIGHTHOUSE REPORT SUMMARIZATION
// ========================================

export async function summarizeLighthouse(
  directory
) {
  const groups = [
    { page: 'home', device: 'mobile' },
    { page: 'projects', device: 'mobile' },
    { page: 'about', device: 'mobile' },
    { page: 'case-study', device: 'mobile' },
    { page: 'home', device: 'desktop' },
  ]

  const results = []

  for (const group of groups) {
    const samples = []

    for (let run = 1; run <= 3; run++) {
      const filename =
        `${group.page}-${group.device}-${run}.json`

      const report = JSON.parse(
        await readFile(
          resolve(directory, filename),
          'utf8'
        )
      )

      samples.push(
        extractLighthouseMetrics(
          report,
          group.page,
          group.device
        )
      )
    }

    const versions = new Set(
      samples.map(
        sample => sample.lighthouseVersion
      )
    )

    if (versions.size !== 1) {
      throw new Error(
        'Lighthouse versions differ between repeated runs.'
      )
    }

    const keys = [
      'performance',
      'accessibility',
      'bestPractices',
      'seo',
      'fcpMs',
      'lcpMs',
      'tbtMs',
      'cls',
      'speedIndexMs',
    ]

    const metrics = {}

    for (const key of keys) {
      metrics[key] = Number(
        median(
          samples.map(sample => sample[key])
        ).toFixed(key === 'cls' ? 4 : 2)
      )
    }

    results.push({
      ...group,

      runs: samples.length,

      lighthouseVersion:
        samples[0].lighthouseVersion,

      median: metrics,

      samples,
    })
  }

  return {
    schemaVersion: 1,

    generatedAt:
      new Date().toISOString(),

    results,
  }
}

// ========================================
// REPORT OUTPUT
// ========================================

function getReportDirectory(label) {
  if (
    !/^[a-z0-9][a-z0-9.-]*$/i.test(label)
  ) {
    throw new Error(
      'Invalid performance report label.'
    )
  }

  return resolve(
    frontendRoot,
    'reports',
    'performance',
    label
  )
}

async function saveJSON(file, data) {
  await writeFile(
    file,
    `${JSON.stringify(data, null, 2)}\n`,
    'utf8'
  )
}

// ========================================
// COMMAND-LINE INTERFACE
// ========================================

async function main() {
  const mode = process.argv[2] || 'bundle'

  const label =
    process.argv[3] || 'lesson-30.1'

  if (!['bundle', 'lighthouse'].includes(mode)) {
    throw new Error(
      'Supported modes: bundle, lighthouse.'
    )
  }

  const directory =
    getReportDirectory(label)

  await mkdir(
    directory,
    {
      recursive: true,
    }
  )

  console.log('-----------------------------------')
  console.log('Portfolio V2 Performance Baseline')
  console.log('-----------------------------------')
  console.log('Mode:', mode)
  console.log('Report label:', label)

  if (mode === 'bundle') {
    const report = await analyzeBundle()

    console.table(report.summary)

    console.log('\nJavaScript and CSS files')

    console.table(
      report.files.map(file => ({
        file: file.file,
        type: file.type,

        entryGraph:
          file.initial ? 'STATIC' : 'OTHER',

        rawKB: file.rawKB,
        gzipKB: file.gzipKB,
      }))
    )

    console.log(
      '\nLarge JavaScript chunks:',
      report.largeChunks.length
    )

    await saveJSON(
      resolve(directory, 'bundle.json'),
      report
    )

  } else {
    const report =
      await summarizeLighthouse(directory)

    console.table(
      report.results.map(result => ({
        page: result.page,
        device: result.device,
        runs: result.runs,
        ...result.median,
      }))
    )

    await saveJSON(
      resolve(
        directory,
        'lighthouse-summary.json'
      ),
      report
    )
  }

  console.log('\nReport directory:', directory)

  console.log('FINAL RESULT: PASSED')
}

const invokedDirectly =
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href
    === import.meta.url

if (invokedDirectly) {
  main().catch(error => {
    console.error(
      'Performance analysis failed:',
      error.message
    )

    process.exitCode = 1
  })
}