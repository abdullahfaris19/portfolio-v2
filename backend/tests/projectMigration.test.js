import test from 'node:test'

import assert from 'node:assert/strict'

import {

  mkdtemp,

  mkdir,

  writeFile,

  rm,

} from 'node:fs/promises'

import { tmpdir } from 'node:os'

import path from 'node:path'

import {

  buildProjectPlans,

  classifyProjects,

} from '../scripts/migration/projectMapper.js'

import {

  createMissingDrafts,

  approvalFingerprint,

  loadAdminProjects,

} from '../scripts/migration/projectMigration.js'

import {

  classifyMedia,

  readLocalImage,

  migrateProjectMedia,

} from '../scripts/migration/projectMediaMigration.js'

const plans = buildProjectPlans()

const ID = 'a'.repeat(24)

function draft(plan = plans[0]) {

  return {

    ...plan.payload,

    _id: ID,

    publicationStatus: 'draft',

    publishedAt: null,

    updatedAt: '2026-12-30T00:00:00.000Z',

    gallery: [],

  }
}

test(
  'Draft migration creates only new records',
  async () => {

    const rows = classifyProjects(
      [plans[0]],
      []
    )

    let creations = 0

    const results =
      await createMissingDrafts(

        rows,

        {

          list: async () => [],

          create: async payload => {

            creations += 1

            return {
              ...draft(),
              ...payload,
            }
          },

          verifyHidden: async () => {},

        }

      )

    assert.equal(creations, 1)

    assert.equal(
      results[0].result,
      'DRAFT_CREATED'
    )

  }
)

test(
  'Re-execution skips matching drafts',
  async () => {

    const rows = classifyProjects(
      [plans[0]],
      [draft()]
    )

    const result =
      await createMissingDrafts(

        rows,

        {

          list: async () => [draft()],

          create: async () => {

            assert.fail(
              'Creation must not run.'
            )

          },

          verifyHidden: async () => {},

        }

      )

    assert.equal(

      result[0].result,

      'SKIPPED_EXISTING'

    )

  }
)

test(
  'Migration stops if a duplicate appears after approval',
  async () => {

    const rows = classifyProjects(
      [plans[0]],
      []
    )

    await assert.rejects(

      createMissingDrafts(

        rows,

        {

          list: async () => [draft()],

          create: async () => {
            assert.fail('Write must not run.')
          },

          verifyHidden: async () => {},

        }

      ),

      /changed after approval/

    )

  }
)

test(
  'Unexpected publication state stops migration',
  async () => {

    const rows = classifyProjects(
      [plans[0]],
      []
    )

    await assert.rejects(

      createMissingDrafts(

        rows,

        {

          list: async () => [],

          create: async () => ({

            ...draft(),

            publicationStatus: 'published',

          }),

          verifyHidden: async () => {},

        }

      ),

      /verification failed/

    )

  }
)

test(
  'Approval fingerprint changes when database records change',
  () => {

    const before = approvalFingerprint(

      'apply',

      plans,

      [],

      []

    )

    const after = approvalFingerprint(

      'apply',

      plans,

      [draft()],

      []

    )

    assert.notEqual(
      before,
      after
    )

  }
)

test(
  'Draft and media approvals are different',
  () => {

    assert.notEqual(

      approvalFingerprint(
        'apply', plans, [], []
      ),

      approvalFingerprint(
        'media', plans, [], []
      )

    )

  }
)

test(
  'Incomplete API catalogue is rejected',
  async () => {

    await assert.rejects(

      loadAdminProjects(
        async () => ({

          status: 200,

          body: {

            success: true,

            data: {

              projects: [],

              pagination: {

                page: 1,

                limit: 50,

                total: 1,

                totalPages: 1,

              },

            },

          },

        })
      ),

      /Incomplete/

    )

  }
)

test(
  'Existing cover images are never replaced',
  () => {

    const rows = classifyProjects(

      [plans[0]],

      [{

        ...draft(),

        coverImage: {
          url: 'https://example.com/image.webp',
        },

      }]

    )

    const [media] = classifyMedia(

      rows,

      [{

        slug: plans[0].slug,

        target: 'cover',

        status: 'READY',

      }]

    )

    assert.equal(

      media.action,

      'SKIP_EXISTING_COVER'

    )

  }
)

test(
  'Existing galleries are not automatically appended',
  () => {

    const rows = classifyProjects(

      [plans[0]],

      [{

        ...draft(),

        gallery: [{
          url: 'https://example.com/gallery.webp',
        }],

      }]

    )

    const [media] = classifyMedia(

      rows,

      [{

        slug: plans[0].slug,

        target: 'gallery',

        status: 'READY',

      }]

    )

    assert.equal(

      media.action,

      'SKIP_EXISTING_GALLERY'

    )

  }
)

test(
  'Missing and unsafe image paths are rejected',
  async () => {

    const root = await mkdtemp(
      path.join(tmpdir(), 'migration-media-')
    )

    try {

      await mkdir(
        path.join(root, 'images')
      )

      await writeFile(

        path.join(
          root,
          'images',
          'test.webp'
        ),

        Buffer.from('local-test-data')

      )

      const available =
        await readLocalImage(
          root,
          'images/test.webp'
        )

      assert.equal(
        available.status,
        'READY'
      )

      const missing =
        await readLocalImage(
          root,
          'missing.webp'
        )

      assert.equal(
        missing.status,
        'MISSING_FILE'
      )

      const unsafe =
        await readLocalImage(
          root,
          '../outside.webp'
        )

      assert.equal(
        unsafe.status,
        'UNSAFE_LOCAL_PATH'
      )

    } finally {

      await rm(
        root,
        { recursive: true, force: true }
      )

    }

  }
)

test(
  'Changed image contents prevent uploads',
  async () => {

    const rows = classifyProjects(
      [plans[0]],
      [draft()]
    )

    await assert.rejects(

      migrateProjectMedia(

        rows,

        [{

          slug: plans[0].slug,

          target: 'cover',

          path: 'images/cover.webp',

          alt: 'Project screenshot',

          status: 'READY',

          hash: 'approved-hash',

        }],

        {

          getProject: async () => draft(),

          getMedia: async () => ({

            projectId: ID,

            publicationStatus: 'draft',

            revision: 1,

            coverImage: null,

            gallery: [],

          }),

          readAsset: async () => ({

            status: 'READY',

            hash: 'changed-hash',

          }),

          upload: async () => {
            assert.fail('Upload must not run.')
          },

        }

      ),

      /Image changed/

    )

  }
)