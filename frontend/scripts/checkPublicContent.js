import assert from 'node:assert/strict'

import process from 'node:process'

import {
  randomUUID,
} from 'node:crypto'

import {
  createPublicContentService,
  PublicContentError,
} from '../src/services/publicContentService.js'

const api = createPublicContentService({
  baseUrl:
    process.env.PORTFOLIO_PUBLIC_API_URL
    || 'http://localhost:5000/api',

  timeoutMs: 15000,
})

let passed = 0
let skipped = 0

function pass(message) {
  passed += 1

  console.log(`[PASS] ${message}`)
}

function skip(message) {
  skipped += 1

  console.log(`[SKIP] ${message}`)
}

async function checkList(resource, label) {
  const result = await api.get(resource)

  assert.ok(
    Array.isArray(result.items)
  )

  assert.ok(
    Number.isInteger(
      result.pagination.total
    )
  )

  pass(
    `${label}: ${result.items.length} loaded, `
    + `${result.pagination.total} published records`
  )

  return result
}

async function run() {
  console.log('-----------------------------------')

  console.log(
    'Portfolio V2 — Public Content Diagnostics'
  )

  console.log('-----------------------------------')

  try {
    // ==================================
    // PROJECTS
    // ==================================

    const projects = await checkList(
      'projects',
      'Projects'
    )

    const cachedProjects =
      await api.get('projects')

    assert.equal(
      projects,
      cachedProjects
    )

    pass('Memory cache reused project response')

    // ==================================
    // FEATURED PROJECTS
    // ==================================

    const featured = await api.get(
      'featuredProjects',

      { limit: 6 }
    )

    assert.ok(
      Array.isArray(featured)
    )

    assert.ok(featured.length <= 6)

    pass(
      `Featured projects: ${featured.length} loaded`
    )

    // ==================================
    // INDIVIDUAL PROJECT
    // ==================================

    if (projects.items.length > 0) {
      const firstProject = projects.items[0]

      const detail = await api.get(
        'project',

        {
          slug: firstProject.slug,
        }
      )

      assert.equal(
        detail.slug,
        firstProject.slug
      )

      pass('Individual project details loaded')

    } else {
      skip(
        'Project details — no published projects yet'
      )
    }

    // ==================================
    // SKILLS
    // ==================================

    await checkList(
      'skills',
      'Skills'
    )

    const grouped = await api.get(
      'groupedSkills'
    )

    assert.ok(
      Array.isArray(grouped.groups)
    )

    pass(
      `Grouped skills: ${grouped.groups.length} categories, `
      + `${grouped.total} skills`
    )

    // ==================================
    // EXPERIENCE
    // ==================================

    await checkList(
      'experiences',
      'Experiences'
    )

    // ==================================
    // EDUCATION
    // ==================================

    await checkList(
      'educations',
      'Education'
    )

    // ==================================
    // NOT-FOUND HANDLING
    // ==================================

    await assert.rejects(
      api.get('project', {
        slug: `diagnostic-missing-${randomUUID()}`,
      }),

      {
        kind: 'not-found',
        status: 404,
      }
    )

    pass('Missing project returns safe not-found error')

    console.log('-----------------------------------')

    console.log(
      `Successful checks: ${passed}`
    )

    console.log(
      `Skipped checks: ${skipped}`
    )

    console.log(
      'Database modifications: NONE'
    )

    console.log('FINAL RESULT: PASSED')

    console.log('-----------------------------------')

  } catch (error) {
    console.error('\nPublic content diagnostic failed.')

    console.error(
      'Error type:',
      error instanceof PublicContentError
        ? error.kind
        : error.name
    )

    if (error instanceof PublicContentError) {
      console.error(
        'Message:',
        error.message
      )

      if (error.status) {
        console.error(
          'HTTP status:',
          error.status
        )
      }
    }

    console.error(
      `Successful checks before failure: ${passed}`
    )

    console.error(
      'FINAL RESULT: FAILED'
    )

    process.exitCode = 1

  } finally {
    api.clear()
  }
}

await run()