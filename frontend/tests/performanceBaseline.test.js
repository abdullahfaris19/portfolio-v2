import test from 'node:test'

import assert from 'node:assert/strict'

import {
  collectStaticEntryFiles,
  extractLighthouseMetrics,
  median,
} from '../scripts/performanceBaseline.js'

// ========================================
// TEST MANIFEST
// ========================================

function createManifest() {
  return {
    'index.html': {
      isEntry: true,
      file: 'assets/main.js',

      css: [
        'assets/main.css',
      ],

      imports: [
        'shared.js',
      ],

      dynamicImports: [
        'scene.js',
      ],
    },

    'shared.js': {
      file: 'assets/shared.js',

      css: [
        'assets/shared.css',
      ],
    },

    'scene.js': {
      isDynamicEntry: true,

      file: 'assets/scene.js',
    },
  }
}

// ========================================
// MANIFEST TESTS
// ========================================

test('Entry JavaScript is included', () => {
  const files =
    collectStaticEntryFiles(
      createManifest()
    )

  assert.equal(
    files.has('assets/main.js'),
    true
  )
})

test('Static shared JavaScript is included', () => {
  const files =
    collectStaticEntryFiles(
      createManifest()
    )

  assert.equal(
    files.has('assets/shared.js'),
    true
  )
})

test('Entry and imported CSS are included', () => {
  const files =
    collectStaticEntryFiles(
      createManifest()
    )

  assert.equal(
    files.has('assets/main.css'),
    true
  )

  assert.equal(
    files.has('assets/shared.css'),
    true
  )
})

test('Dynamic chunks are not counted as static entry files', () => {
  const files =
    collectStaticEntryFiles(
      createManifest()
    )

  assert.equal(
    files.has('assets/scene.js'),
    false
  )
})

test('Shared imports are counted only once', () => {
  const manifest = createManifest()

  manifest['index.html']
    .imports.push('shared.js')

  const files =
    collectStaticEntryFiles(manifest)

  assert.equal(files.size, 4)
})

test('Circular imports do not cause infinite recursion', () => {
  const manifest = createManifest()

  manifest['shared.js'].imports = [
    'index.html',
  ]

  const files =
    collectStaticEntryFiles(manifest)

  assert.equal(files.size, 4)
})

test('Missing dependencies fail safely', () => {
  const manifest = createManifest()

  manifest['index.html'].imports = [
    'missing.js',
  ]

  assert.throws(
    () => collectStaticEntryFiles(manifest),
    /Missing manifest dependency/
  )
})

test('A manifest without entries is rejected', () => {
  assert.throws(
    () => collectStaticEntryFiles({}),
    /no entry points/
  )
})

// ========================================
// MEDIAN TESTS
// ========================================

test('Median works with three measurements', () => {
  assert.equal(
    median([90, 65, 80]),
    80
  )
})

test('Median works with an even sample count', () => {
  assert.equal(
    median([10, 20, 30, 40]),
    25
  )
})

test('Median does not modify the original array', () => {
  const values = [90, 10, 50]

  median(values)

  assert.deepEqual(
    values,
    [90, 10, 50]
  )
})

test('Invalid median measurements are rejected', () => {
  assert.throws(
    () => median([])
  )

  assert.throws(
    () => median([10, NaN])
  )
})

// ========================================
// LIGHTHOUSE FIXTURE
// ========================================

function createLighthouseReport() {
  return {
    lighthouseVersion: 'test-version',

    requestedUrl:
      'http://localhost:5173/#/projects',

    finalDisplayedUrl:
      'http://localhost:5173/#/projects',

    configSettings: {
      formFactor: 'mobile',
    },

    categories: {
      performance: {
        score: 0.85,
      },

      accessibility: {
        score: 0.95,
      },

      'best-practices': {
        score: 0.96,
      },

      seo: {
        score: 0.98,
      },
    },

    audits: {
      'first-contentful-paint': {
        numericValue: 1200,
      },

      'largest-contentful-paint': {
        numericValue: 2400,
      },

      'total-blocking-time': {
        numericValue: 150,
      },

      'cumulative-layout-shift': {
        numericValue: 0.05,
      },

      'speed-index': {
        numericValue: 2000,
      },
    },
  }
}

// ========================================
// LIGHTHOUSE TESTS
// ========================================

test('Lighthouse percentages and metrics are extracted', () => {
  const metrics =
    extractLighthouseMetrics(
      createLighthouseReport(),
      'projects',
      'mobile'
    )

  assert.equal(
    metrics.performance,
    85
  )

  assert.equal(
    metrics.accessibility,
    95
  )

  assert.equal(
    metrics.lcpMs,
    2400
  )

  assert.equal(
    metrics.cls,
    0.05
  )
})

test('Wrong audited routes are rejected', () => {
  assert.throws(
    () => extractLighthouseMetrics(
      createLighthouseReport(),
      'about',
      'mobile'
    ),

    /wrong page/
  )
})

test('Wrong device configuration is rejected', () => {
  assert.throws(
    () => extractLighthouseMetrics(
      createLighthouseReport(),
      'projects',
      'desktop'
    ),

    /desktop Lighthouse/
  )
})

test('Invalid Lighthouse scores are rejected', () => {
  const report =
    createLighthouseReport()

  report.categories.performance.score =
    null

  assert.throws(
    () => extractLighthouseMetrics(
      report,
      'projects',
      'mobile'
    ),

    /Invalid Lighthouse category/
  )
})

test('Lighthouse runtime failures are rejected', () => {
  const report =
    createLighthouseReport()

  report.runtimeError = {
    code: 'TEST_ERROR',
  }

  assert.throws(
    () => extractLighthouseMetrics(
      report,
      'projects',
      'mobile'
    ),

    /runtime error/
  )
})

test('Unexpected external preview origins are rejected', () => {
  const report =
    createLighthouseReport()

  report.requestedUrl =
    'https://example.com/#/projects'

  assert.throws(
    () => extractLighthouseMetrics(
      report,
      'projects',
      'mobile'
    ),

    /local production preview/
  )
})