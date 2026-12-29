import 'dotenv/config'

import sharp from 'sharp'

import {
  getAuthConfig,
} from '../config/auth.js'

const config = getAuthConfig()

const BASE_URL =
  `http://127.0.0.1:${process.env.PORT || 5000}/api`

const ORIGIN =
  process.env.CLIENT_URL ||
  'http://localhost:5173'

const email =
  process.env.PORTFOLIO_ADMIN_EMAIL

const password =
  process.env.PORTFOLIO_ADMIN_PASSWORD

const slug =
  `lesson27-media-check-${Date.now()}`

let cookie = ''

let csrfToken = ''

let projectId = ''

const uploadedAssets = []

// ========================================
// HTTP REQUEST HELPER
// ========================================

async function api(
  method,
  path,
  body
) {
  const headers = {
    Origin: ORIGIN,
  }

  if (cookie) {
    headers.Cookie = cookie
  }

  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken
  }

  const multipart =
    body instanceof FormData

  if (
    body !== undefined &&
    !multipart
  ) {
    headers['Content-Type'] =
      'application/json'
  }

  const response = await fetch(
    `${BASE_URL}${path}`,

    {
      method,

      headers,

      body:
        body === undefined
          ? undefined
          : multipart
            ? body
            : JSON.stringify(body),

      redirect: 'error',

      signal: AbortSignal.timeout(60000),
    }
  )

  const result = await response.json()
    .catch(() => null)

  if (
    !response.ok ||
    result?.success !== true
  ) {
    throw new Error(
      `${method} ${path} returned HTTP ${response.status}`
    )
  }

  return {
    data: result.data,

    response,
  }
}

function check(condition, message) {
  if (!condition) {
    throw new Error(message)
  }

  console.log(`[PASS] ${message}`)
}

// ========================================
// GENERATE A SAMPLE UPLOAD
// ========================================

async function createImageForm(
  color,
  alt
) {
  const buffer = await sharp({
    create: {
      width: 800,

      height: 400,

      channels: 3,

      background: color,
    },
  })
    .png()
    .toBuffer()

  const form = new FormData()

  form.append(
    'image',

    new Blob(
      [buffer],

      { type: 'image/png' }
    ),

    'lesson27-test.png'
  )

  form.append('alt', alt)

  return form
}

// ========================================
// LIVE DIAGNOSTIC
// ========================================

async function run() {
  if (!email || !password) {
    throw new Error(
      'Administrator credentials are required.'
    )
  }

  // LOGIN

  const login = await api(
    'POST',

    '/auth/login',

    {
      email,
      password,
    }
  )

  cookie = login.response.headers
    .getSetCookie()
    .find(value =>
      value.startsWith(
        `${config.cookieName}=`
      )
    )
    ?.split(';')[0] || ''

  csrfToken =
    login.data?.csrfToken || ''

  check(
    Boolean(cookie && csrfToken),

    'Administrator authentication'
  )

  // CREATE TEMPORARY PROJECT

  console.log('Temporary project:', slug)

  const created = await api(
    'POST',

    '/admin/projects',

    {
      title: 'Lesson 27 Media Diagnostic',

      slug,

      shortDescription:
        'Temporary image upload verification.',

      description:
        'Temporary project for secure media API testing.',

      category: 'frontend',

      status: 'completed',

      technologies: ['React', 'Node.js'],

      featured: false,
    }
  )

  projectId =
    created.data._id ||
    created.data.id

  check(
    Boolean(projectId),

    'Temporary draft project created'
  )

  const path =
    `/admin/projects/${projectId}/media`

  let media = (
    await api('GET', path)
  ).data

  // UPLOAD DIRECT COVER

  media = (
    await api(
      'POST',

      `${path}/cover?revision=${media.revision}`,

      await createImageForm(
        '#2563eb',

        'Temporary cover'
      )
    )
  ).data

  uploadedAssets.push(
    media.coverImage.publicId
  )

  check(
    media.coverImage.format === 'webp',

    'Cover uploaded to Cloudinary and saved'
  )

  // UPLOAD FIRST GALLERY IMAGE

  media = (
    await api(
      'POST',

      `${path}/gallery?revision=${media.revision}`,

      await createImageForm(
        '#16a34a',

        'First screenshot'
      )
    )
  ).data

  uploadedAssets.push(
    media.gallery.at(-1).publicId
  )

  check(
    media.gallery.length === 1,

    'First gallery image saved'
  )

  // UPLOAD SECOND GALLERY IMAGE

  media = (
    await api(
      'POST',

      `${path}/gallery?revision=${media.revision}`,

      await createImageForm(
        '#d97706',

        'Second screenshot'
      )
    )
  ).data

  uploadedAssets.push(
    media.gallery.at(-1).publicId
  )

  check(
    media.gallery.length === 2,

    'Second gallery image saved'
  )

  // REORDER

  media = (
    await api(
      'PATCH',

      `${path}/gallery/order?revision=${media.revision}`,

      {
        order: [1, 0],
      }
    )
  ).data

  check(
    media.gallery[0].alt ===
      'Second screenshot',

    'Gallery reordering'
  )

  // SELECT COVER FROM GALLERY

  media = (
    await api(
      'PATCH',

      `${path}/cover/from-gallery?revision=${media.revision}`,

      {
        index: 0,
      }
    )
  ).data

  check(
    media.coverImage.publicId ===
      media.gallery[0].publicId,

    'Gallery image selected as cover'
  )

  // UPDATE ALT TEXT

  media = (
    await api(
      'PATCH',

      `${path}/gallery/0/alt?revision=${media.revision}`,

      {
        alt: 'Updated screenshot description',
      }
    )
  ).data

  check(
    media.gallery[0].alt ===
      'Updated screenshot description',

    'Alternative text updated'
  )

  // VERIFY DATABASE PERSISTENCE

  const persisted = (
    await api('GET', path)
  ).data

  check(
    persisted.gallery.length === 2 &&
    persisted.revision === media.revision,

    'Media persisted in MongoDB'
  )

  // REMOVE GALLERY REFERENCE

  const coverId =
    media.coverImage.publicId

  media = (
    await api(
      'DELETE',

      `${path}/gallery/0?revision=${media.revision}`
    )
  ).data

  check(
    media.gallery.length === 1 &&
    media.coverImage.publicId === coverId,

    'Gallery removal preserves shared cover'
  )

  // REMOVE COVER REFERENCE

  media = (
    await api(
      'DELETE',

      `${path}/cover?revision=${media.revision}`
    )
  ).data

  check(
    media.coverImage === null,

    'Cover reference removed'
  )

  // REMOVE REMAINING GALLERY REFERENCE

  media = (
    await api(
      'DELETE',

      `${path}/gallery/0?revision=${media.revision}`
    )
  ).data

  check(
    media.gallery.length === 0,

    'Gallery is empty'
  )

  console.log('')
  console.log('MEDIA DIAGNOSTICS PASSED')
}

// ========================================
// EXECUTION AND CLEANUP
// ========================================

try {
  await run()

} catch (error) {
  console.error(
    'Media diagnostic failed:',

    error.message
  )

  process.exitCode = 1

} finally {
  if (projectId && cookie && csrfToken) {
    try {
      await api(
        'PATCH',

        `/admin/projects/${projectId}/archive`,

        {}
      )

      await api(
        'DELETE',

        `/admin/projects/${projectId}`
      )

      console.log(
        '[PASS] Temporary project removed'
      )

    } catch {
      console.error(
        'Temporary project cleanup failed:',
        slug
      )

      process.exitCode = 1
    }
  }

  if (cookie && csrfToken) {
    try {
      await api(
        'POST',

        '/auth/logout',

        {}
      )

      console.log('[PASS] Administrator logout')

    } catch {
      console.error(
        'Unable to confirm logout.'
      )

      process.exitCode = 1
    }
  }

  if (uploadedAssets.length > 0) {
    console.log('')
    console.log(
      'Temporary Cloudinary asset IDs:'
    )

    for (const id of uploadedAssets) {
      console.log(id)
    }

    console.log(
      'Remove these test assets from Cloudinary after confirming the temporary project was deleted.'
    )
  }

  console.log(
    process.exitCode
      ? 'FINAL RESULT: FAILED'
      : 'FINAL RESULT: PASSED'
  )
}