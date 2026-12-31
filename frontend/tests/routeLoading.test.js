import test from 'node:test'

import assert from 'node:assert/strict'

import {
  createRouteLoader,
  matchPublicRoute,
  canPreload,
  resolvePublicNavigation,
} from '../src/routes/routeLoading.js'

const currentUrl =
  'http://localhost:5173/#/'

test(
  'Route imports are shared by preload and navigation',
  async () => {
    let calls = 0

    const module = {
      default: 'TestPage',
    }

    const loader = createRouteLoader(
      async () => {
        calls += 1

        return module
      }
    )

    const first = loader()
    const second = loader()

    assert.equal(first, second)

    assert.equal(
      await first,
      module
    )

    assert.equal(calls, 1)
  }
)

test(
  'Successful route imports remain cached',
  async () => {
    let calls = 0

    const loader = createRouteLoader(
      async () => {
        calls += 1

        return {
          default: 'Page',
        }
      }
    )

    await loader()
    await loader()
    await loader()

    assert.equal(calls, 1)
  }
)

test(
  'Failed speculative imports can be attempted again',
  async () => {
    let calls = 0

    const loader = createRouteLoader(
      async () => {
        calls += 1

        if (calls === 1) {
          throw new Error(
            'Temporary loading failure'
          )
        }

        return {
          default: 'RecoveredPage',
        }
      }
    )

    await assert.rejects(
      loader(),
      /Temporary loading failure/
    )

    const result = await loader()

    assert.equal(
      result.default,
      'RecoveredPage'
    )

    assert.equal(calls, 2)
  }
)

test(
  'Public route modules are matched correctly',
  () => {
    assert.equal(
      matchPublicRoute('/'),
      'Home'
    )

    assert.equal(
      matchPublicRoute('/projects'),
      'Projects'
    )

    assert.equal(
      matchPublicRoute('/about'),
      'About'
    )
  }
)

test(
  'Individual project case studies share a route module',
  () => {
    assert.equal(
      matchPublicRoute(
        '/projects/velora-coffee'
      ),
      'ProjectDetails'
    )
  }
)

test(
  'Trailing route slashes are supported',
  () => {
    assert.equal(
      matchPublicRoute('/projects/'),
      'Projects'
    )
  }
)

test(
  'Admin and unknown routes are not preloaded',
  () => {
    assert.equal(
      matchPublicRoute('/admin/dashboard'),
      null
    )

    assert.equal(
      matchPublicRoute('/unknown'),
      null
    )
  }
)

test(
  'Internal HashRouter links are supported',
  () => {
    assert.equal(
      resolvePublicNavigation(
        '#/projects',
        currentUrl
      ),
      'Projects'
    )
  }
)

test(
  'External website links are ignored',
  () => {
    assert.equal(
      resolvePublicNavigation(
        'https://example.com/#/projects',
        currentUrl
      ),
      null
    )
  }
)

test(
  'Ordinary HTML anchors are ignored',
  () => {
    assert.equal(
      resolvePublicNavigation(
        '#main-content',
        currentUrl
      ),
      null
    )
  }
)

test(
  'Current page and filter-only changes are ignored',
  () => {
    assert.equal(
      resolvePublicNavigation(
        '#/projects?category=frontend',
        'http://localhost:5173/#/projects'
      ),
      null
    )
  }
)

test(
  'Admin navigation is excluded from public preloading',
  () => {
    assert.equal(
      resolvePublicNavigation(
        '#/admin/login',
        currentUrl
      ),
      null
    )
  }
)

test(
  'Navigation to another document is ignored',
  () => {
    assert.equal(
      resolvePublicNavigation(
        '/another-site/#/projects',
        currentUrl
      ),
      null
    )
  }
)

test(
  'Malformed URLs are safely rejected',
  () => {
    assert.equal(
      resolvePublicNavigation(
        'http://[',
        currentUrl
      ),
      null
    )
  }
)

test(
  'Data-saving connections disable preloading',
  () => {
    assert.equal(
      canPreload({
        saveData: true,
        effectiveType: '4g',
      }),
      false
    )
  }
)

test(
  'Slow connections disable preloading',
  () => {
    for (
      const speed of [
        'slow-2g',
        '2g',
        '3g',
      ]
    ) {
      assert.equal(
        canPreload({
          effectiveType: speed,
        }),
        false
      )
    }
  }
)

test(
  'Normal connections allow preloading',
  () => {
    assert.equal(
      canPreload({
        effectiveType: '4g',
        saveData: false,
      }),
      true
    )
  }
)

test(
  'Browsers without Network Information API remain supported',
  () => {
    assert.equal(
      canPreload(undefined),
      true
    )
  }
)