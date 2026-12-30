import {
  realpath,
  stat,
  readFile,
} from 'node:fs/promises'

import path from 'node:path'

import {
  createHash,
} from 'node:crypto'

import {
  inspectMedia,
} from './mediaAudit.js'

import {
  matchesPayload,
} from './projectMapper.js'

import {
  projectId,
} from './projectMigration.js'

// ========================================
// APPROVED MEDIA MANIFEST
// ========================================

const MEDIA_OVERRIDES = {

  'velora-coffee': {

    cover:
      'images/projects/velora-coffee-nine.vercel.app_.jpg',

    gallery: [],

  },

}

// Add gallery entries later using:
// { path: 'images/projects/gallery/velora-menu.webp',
//   alt: 'Velora Coffee product menu' }

const MAX_BYTES = 5 * 1024 * 1024

const MIME_TYPES = {

  '.jpg': 'image/jpeg',

  '.jpeg': 'image/jpeg',

  '.png': 'image/png',

  '.webp': 'image/webp',

}

// ========================================
// READ AND VALIDATE A LOCAL IMAGE
// ========================================

export async function readLocalImage(
  publicRoot,
  relativePath
) {

  const status = await inspectMedia(
    relativePath,
    publicRoot
  )

  if (
    status !== 'LOCAL_UPLOAD_REQUIRED'
  ) {
    return { status }
  }

  const mime = MIME_TYPES[
    path.extname(relativePath).toLowerCase()
  ]

  if (!mime) {
    return {
      status: 'UNSUPPORTED_IMAGE_TYPE',
    }
  }

  const root = await realpath(publicRoot)

  const file = await realpath(
    path.resolve(root, relativePath)
  )

  const relative = path.relative(root, file)

  if (
    !relative ||
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    return {
      status: 'UNSAFE_LOCAL_PATH',
    }
  }

  const details = await stat(file)

  if (
    !details.isFile() ||
    details.size < 1 ||
    details.size > MAX_BYTES
  ) {
    return {
      status: 'INVALID_IMAGE_SIZE',
    }
  }

  const bytes = await readFile(file)

  if (
    bytes.length < 1 ||
    bytes.length > MAX_BYTES
  ) {
    return {
      status: 'INVALID_IMAGE_SIZE',
    }
  }

  return {

    status: 'READY',

    bytes,

    mime,

    name: path.basename(file),

    hash: createHash('sha256')
      .update(bytes)
      .digest('hex'),

  }
}

// ========================================
// BUILD MEDIA MIGRATION PLAN
// ========================================

export async function prepareProjectMedia(
  plans,
  publicRoot
) {

  const result = []

  for (const plan of plans) {

    const override =
      MEDIA_OVERRIDES[plan.slug] || {}

    const assets = [

      {

        target: 'cover',

        path:
          override.cover || plan.cover.path,

        alt: plan.cover.alt,

      },

      ...(override.gallery || [])
        .map(image => ({

          target: 'gallery',

          path: image.path,

          alt: image.alt,

        })),

    ]

    if (
      assets.filter(
        asset => asset.target === 'gallery'
      ).length > 20
    ) {
      throw new Error(
        'Too many migration gallery images.'
      )
    }

    const seen = new Set()

    for (const asset of assets) {

      if (
        seen.has(asset.path) ||
        typeof asset.alt !== 'string' ||
        !asset.alt.trim() ||
        asset.alt.length > 250
      ) {
        throw new Error(
          'Invalid media manifest.'
        )
      }

      seen.add(asset.path)

      const local = await readLocalImage(
        publicRoot,
        asset.path
      )

      result.push({

        slug: plan.slug,

        ...asset,

        status: local.status,

        hash: local.hash || null,

      })

    }

  }

  return result
}

// ========================================
// DETERMINE MEDIA ACTIONS
// ========================================

export function classifyMedia(
  rows,
  assets
) {

  return assets.map(asset => {

    const row = rows.find(
      item => item.plan.slug === asset.slug
    )

    let action = asset.status

    if (asset.status === 'READY') {

      if (
        row?.action !== 'MATCHING_DRAFT'
      ) {

        action = 'WAIT_FOR_MATCHING_DRAFT'

      } else if (
        asset.target === 'cover' &&
        row.record.coverImage?.url
      ) {

        action = 'SKIP_EXISTING_COVER'

      } else if (
        asset.target === 'gallery' &&
        row.record.gallery?.length
      ) {

        action = 'SKIP_EXISTING_GALLERY'

      } else if (
        asset.target === 'gallery' &&
        assets.some(item =>
          item.slug === asset.slug &&
          item.target === 'gallery' &&
          item.status !== 'READY'
        )
      ) {

        action = 'GALLERY_REVIEW_REQUIRED'

      } else {

        action = 'UPLOAD_READY'

      }
    }

    return {

      ...asset,

      action,

    }

  })
}

// ========================================
// VALIDATE MEDIA REVISION SNAPSHOT
// ========================================

function validateSnapshot(
  snapshot,
  id
) {

  if (
    snapshot?.projectId !== id ||
    snapshot.publicationStatus !== 'draft' ||
    !Number.isSafeInteger(snapshot.revision) ||
    snapshot.revision < 0 ||
    !Array.isArray(snapshot.gallery)
  ) {
    throw new Error(
      'Project media is not an editable draft.'
    )
  }

  return snapshot
}

// ========================================
// EXECUTE APPROVED MEDIA UPLOADS
// ========================================

export async function migrateProjectMedia(
  rows,
  assets,
  {
    getProject,
    getMedia,
    upload,
    readAsset,
  }
) {

  const results = []

  const actions = classifyMedia(rows, assets)

  for (const row of rows) {

    if (
      row.action !== 'MATCHING_DRAFT'
    ) {
      continue
    }

    const approved = actions.filter(
      asset =>
        asset.slug === row.plan.slug &&
        asset.action === 'UPLOAD_READY'
    )

    if (!approved.length) continue

    const id = projectId(row.record)

    let snapshot = validateSnapshot(
      await getMedia(id),
      id
    )

    const current = await getProject(id)

    if (
      current.publicationStatus !== 'draft' ||
      current.updatedAt !== row.record.updatedAt ||
      !matchesPayload(
        row.plan.payload,
        current
      )
    ) {
      throw new Error(
        'Project changed after media approval.'
      )
    }

    // Do not replace existing images.

    if (
      approved.some(a => a.target === 'cover') &&
      snapshot.coverImage
    ) {
      throw new Error(
        'Cover already exists. Run a new dry run.'
      )
    }

    if (
      approved.some(a => a.target === 'gallery') &&
      snapshot.gallery.length
    ) {
      throw new Error(
        'Gallery already exists. Review manually.'
      )
    }

    for (const asset of approved) {

      const local = await readAsset(asset.path)

      if (
        local.status !== 'READY' ||
        local.hash !== asset.hash
      ) {
        throw new Error(
          'Image changed after approval.'
        )
      }

      const previousRevision = snapshot.revision

      snapshot = validateSnapshot(

        await upload({

          id,

          revision: snapshot.revision,

          target: asset.target,

          image: local,

          alt: asset.alt,

        }),

        id

      )

      if (
        snapshot.revision <= previousRevision
      ) {
        throw new Error(
          'Media update verification failed.'
        )
      }

      results.push({

        slug: asset.slug,

        target: asset.target,

        path: asset.path,

        result: 'UPLOADED',

      })

      console.log(
        '[MEDIA UPLOADED]',
        asset.slug,
        asset.target
      )

    }

  }

  return results
}