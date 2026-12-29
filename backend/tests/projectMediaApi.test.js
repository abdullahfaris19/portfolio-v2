import {
  before,
  beforeEach,
  after,
  test,
} from 'node:test'

import assert from 'node:assert/strict'

import { once } from 'node:events'

import express from 'express'

import cookieParser from 'cookie-parser'

import sharp from 'sharp'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = ''

const { createTestAdminAuth } = await import(
  './helpers/adminSession.js'
)

const { createProjectMediaService } = await import(
  '../services/projectMediaService.js'
)

const { createProjectMediaController } = await import(
  '../controllers/projectMediaController.js'
)

const { createProjectMediaRouter } = await import(
  '../routes/projectMediaRoutes.js'
)

const { createAdminProjectRouter } = await import(
  '../routes/adminProjectRoutes.js'
)

const { createMediaUploadLimiter } = await import(
  '../middleware/mediaUploadMiddleware.js'
)

const {
  notFound,
  errorHandler,
} = await import(
  '../middleware/errorMiddleware.js'
)

const { default: ApiError } = await import(
  '../utils/ApiError.js'
)

const auth = createTestAdminAuth()

const projectId = '507f1f77bcf86cd799439011'

const missingId = '507f1f77bcf86cd799439012'

const mediaPath =
  `/api/admin/projects/${projectId}/media`

let stored

let uploadCalls

let cloudFailure

let concurrentChange

let server

let baseUrl

// ========================================
// SAMPLE IMAGES
// ========================================

const testPng = await sharp({
  create: {
    width: 200,
    height: 100,
    channels: 3,
    background: '#2563eb',
  },
})
  .png()
  .toBuffer()

function sampleMedia(name) {
  return {
    url:
      `https://example.com/${name}.webp`,

    publicId: name,

    alt: name,

    width: 200,

    height: 100,

    format: 'webp',
  }
}

// ========================================
// SIMULATED MONGOOSE MODEL
// ========================================

const Model = {
  async findById(id) {
    if (id !== projectId) {
      return null
    }

    const original =
      structuredClone(stored)

    return {
      ...original,

      async save() {
        if (
          this.__v !== stored.__v
        ) {
          const error =
            new Error('Version conflict')

          error.name = 'VersionError'

          throw error
        }

        this.__v += 1

        const {
          save,
          ...record
        } = this

        stored = structuredClone(record)

        return this
      },
    }
  },
}

// ========================================
// MOCK CLOUDINARY SERVICE
// ========================================

const service = createProjectMediaService({
  Model,

  async upload({
    image,
    alt,
  }) {
    uploadCalls += 1

    if (cloudFailure) {
      throw new ApiError(
        502,
        'Cloud image upload failed.'
      )
    }

    if (concurrentChange) {
      stored.__v += 1
    }

    return {
      url:
        `https://res.cloudinary.com/test/image/upload/test-${uploadCalls}.webp`,

      publicId: `test-${uploadCalls}`,

      alt,

      width: image.width,

      height: image.height,

      format: 'webp',
    }
  },
})

const controller =
  createProjectMediaController(service)

// ========================================
// TEST SERVER
// ========================================

const app = express()

app.use(express.json())

app.use(cookieParser())

app.use(
  '/api/admin/projects',

  createAdminProjectRouter(
    undefined,

    auth.guard,

    createProjectMediaRouter({
      controller,

      // A higher independent test limit avoids
      // unrelated tests exhausting the limiter.

      uploadLimiter:
        createMediaUploadLimiter(100),
    })
  )
)

app.use(
  '/limited/admin/projects',

  createAdminProjectRouter(
    undefined,

    auth.guard,

    createProjectMediaRouter({
      controller,

      uploadLimiter:
        createMediaUploadLimiter(1),
    })
  )
)

app.use(notFound)

app.use(errorHandler)

before(async () => {
  server = app.listen(
    0,
    '127.0.0.1'
  )

  await once(server, 'listening')

  baseUrl =
    `http://127.0.0.1:${server.address().port}`
})

beforeEach(() => {
  stored = {
    _id: projectId,

    __v: 0,

    publicationStatus: 'draft',

    gallery: [],
  }

  uploadCalls = 0

  cloudFailure = false

  concurrentChange = false
})

after(async () => {
  if (!server) return

  await new Promise((resolve, reject) => {
    server.close(error => {
      if (error) reject(error)
      else resolve()
    })
  })
})

// ========================================
// HTTP REQUEST HELPERS
// ========================================

function imageForm(
  buffer = testPng,
  type = 'image/png'
) {
  const form = new FormData()

  form.append(
    'image',

    new Blob(
      [buffer],

      { type }
    ),

    'test.png'
  )

  form.append(
    'alt',
    'Test screenshot'
  )

  return form
}

async function request(
  path = mediaPath,
  {
    method = 'GET',

    body,

    authMode = 'valid',

    headers: extraHeaders = {},
  } = {}
) {
  const headers = {
    ...auth.headersFor(authMode),

    ...extraHeaders,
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
    `${baseUrl}${path}`,

    {
      method,

      headers,

      body:
        body === undefined
          ? undefined
          : multipart
            ? body
            : JSON.stringify(body),
    }
  )

  return {
    status: response.status,

    data: await response.json(),
  }
}

function uploadGallery(
  body = imageForm(),
  revision = 0
) {
  return request(
    `${mediaPath}/gallery?revision=${revision}`,

    {
      method: 'POST',

      body,
    }
  )
}

// ========================================
// AUTHENTICATION AND CSRF
// ========================================

test(
  'Anonymous media access is blocked',
  async () => {
    const result = await request(
      mediaPath,

      { authMode: 'none' }
    )

    assert.equal(result.status, 401)
  }
)

test(
  'Invalid administrator session is rejected',
  async () => {
    const result = await request(
      mediaPath,

      { authMode: 'invalid' }
    )

    assert.equal(result.status, 401)
  }
)

test(
  'Authenticated administrator can read media',
  async () => {
    const result = await request()

    assert.equal(result.status, 200)

    assert.equal(
      result.data.data.revision,
      0
    )

    assert.deepEqual(
      result.data.data.gallery,
      []
    )
  }
)

test(
  'Upload requires a valid CSRF token',
  async () => {
    const result = await request(
      `${mediaPath}/gallery?revision=0`,

      {
        method: 'POST',

        authMode: 'no-csrf',

        body: imageForm(),
      }
    )

    assert.equal(result.status, 403)

    assert.equal(uploadCalls, 0)
  }
)

test(
  'Cross-origin image upload is rejected',
  async () => {
    const result = await request(
      `${mediaPath}/cover?revision=0`,

      {
        method: 'POST',

        headers: {
          Origin: 'https://untrusted.example',
        },

        body: imageForm(),
      }
    )

    assert.equal(result.status, 403)

    assert.equal(uploadCalls, 0)
  }
)

// ========================================
// REQUEST VALIDATION
// ========================================

test(
  'Upload requires a media revision',
  async () => {
    const result = await request(
      `${mediaPath}/gallery`,

      {
        method: 'POST',

        body: imageForm(),
      }
    )

    assert.equal(result.status, 400)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'JSON image uploads are rejected',
  async () => {
    const result = await request(
      `${mediaPath}/gallery?revision=0`,

      {
        method: 'POST',

        body: {
          url: 'https://example.com/image.png',
        },
      }
    )

    assert.equal(result.status, 415)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Missing multipart image is rejected',
  async () => {
    const form = new FormData()

    form.append('alt', 'No image')

    const result = await uploadGallery(form)

    assert.equal(result.status, 400)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Fake image content cannot reach Cloudinary',
  async () => {
    const result = await uploadGallery(
      imageForm(
        Buffer.from('This is not an image.')
      )
    )

    assert.equal(result.status, 415)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'SVG upload is rejected',
  async () => {
    const result = await uploadGallery(
      imageForm(
        Buffer.from('<svg></svg>'),

        'image/svg+xml'
      )
    )

    assert.equal(result.status, 415)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Oversized multipart file is rejected',
  async () => {
    const result = await uploadGallery(
      imageForm(
        Buffer.alloc(
          5 * 1024 * 1024 + 1
        )
      )
    )

    assert.equal(result.status, 413)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Unrecognized upload fields are rejected',
  async () => {
    const form = new FormData()

    form.append(
      'image',

      new Blob(
        [testPng],

        { type: 'image/png' }
      ),

      'test.png'
    )

    form.append(
      'publicId',
      'not-allowed'
    )

    const result = await uploadGallery(form)

    assert.equal(result.status, 400)
    assert.equal(uploadCalls, 0)
  }
)

// ========================================
// SUCCESSFUL UPLOADS
// ========================================

test(
  'Valid image is optimized and added to gallery',
  async () => {
    const result = await uploadGallery()

    assert.equal(result.status, 201)

    assert.equal(uploadCalls, 1)

    assert.equal(
      result.data.data.gallery.length,
      1
    )

    assert.equal(
      stored.gallery[0].format,
      'webp'
    )

    assert.equal(
      result.data.data.revision,
      1
    )
  }
)

test(
  'Administrator can upload a cover image',
  async () => {
    const result = await request(
      `${mediaPath}/cover?revision=0`,

      {
        method: 'POST',

        body: imageForm(),
      }
    )

    assert.equal(result.status, 201)

    assert.equal(
      stored.coverImage.format,
      'webp'
    )

    assert.equal(stored.gallery.length, 0)
  }
)

// ========================================
// GALLERY AND COVER OPERATIONS
// ========================================

test(
  'Existing gallery image can become cover',
  async () => {
    stored.gallery = [
      sampleMedia('hero'),
    ]

    const result = await request(
      `${mediaPath}/cover/from-gallery?revision=0`,

      {
        method: 'PATCH',

        body: { index: 0 },
      }
    )

    assert.equal(result.status, 200)

    assert.equal(
      stored.coverImage.publicId,
      'hero'
    )

    assert.equal(stored.gallery.length, 1)
  }
)

test(
  'Cover and gallery alternative text can be edited',
  async () => {
    stored.coverImage =
      sampleMedia('cover')

    stored.gallery = [
      sampleMedia('gallery'),
    ]

    const cover = await request(
      `${mediaPath}/cover/alt?revision=0`,

      {
        method: 'PATCH',

        body: {
          alt: 'Project home page',
        },
      }
    )

    assert.equal(cover.status, 200)

    const gallery = await request(
      `${mediaPath}/gallery/0/alt?revision=1`,

      {
        method: 'PATCH',

        body: {
          alt: 'Product catalogue',
        },
      }
    )

    assert.equal(gallery.status, 200)

    assert.equal(
      stored.coverImage.alt,
      'Project home page'
    )

    assert.equal(
      stored.gallery[0].alt,
      'Product catalogue'
    )
  }
)

test(
  'Gallery can be reordered',
  async () => {
    stored.gallery = [
      sampleMedia('first'),
      sampleMedia('second'),
      sampleMedia('third'),
    ]

    const result = await request(
      `${mediaPath}/gallery/order?revision=0`,

      {
        method: 'PATCH',

        body: {
          order: [2, 0, 1],
        },
      }
    )

    assert.equal(result.status, 200)

    assert.deepEqual(
      stored.gallery.map(item => item.publicId),

      ['third', 'first', 'second']
    )
  }
)

test(
  'Duplicate gallery order indexes are rejected',
  async () => {
    stored.gallery = [
      sampleMedia('first'),
      sampleMedia('second'),
    ]

    const result = await request(
      `${mediaPath}/gallery/order?revision=0`,

      {
        method: 'PATCH',

        body: {
          order: [0, 0],
        },
      }
    )

    assert.equal(result.status, 400)
    assert.equal(stored.__v, 0)
  }
)

test(
  'Stale media revision is rejected',
  async () => {
    stored.__v = 3

    const result = await uploadGallery(
      imageForm(),
      1
    )

    assert.equal(result.status, 409)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Archived project cannot accept uploads',
  async () => {
    stored.publicationStatus = 'archived'

    const result = await uploadGallery()

    assert.equal(result.status, 409)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Gallery cannot exceed 20 images',
  async () => {
    stored.gallery = Array.from(
      { length: 20 },

      (_, index) =>
        sampleMedia(`image-${index}`)
    )

    const result = await uploadGallery()

    assert.equal(result.status, 409)
    assert.equal(uploadCalls, 0)
  }
)

test(
  'Removing gallery image preserves shared cover',
  async () => {
    stored.coverImage =
      sampleMedia('shared')

    stored.gallery = [
      sampleMedia('shared'),
      sampleMedia('another'),
    ]

    const result = await request(
      `${mediaPath}/gallery/0?revision=0`,

      {
        method: 'DELETE',
      }
    )

    assert.equal(result.status, 200)

    assert.equal(
      stored.coverImage.publicId,
      'shared'
    )

    assert.equal(
      stored.gallery.length,
      1
    )
  }
)

test(
  'Removing cover preserves gallery',
  async () => {
    stored.coverImage =
      sampleMedia('cover')

    stored.gallery = [
      sampleMedia('gallery'),
    ]

    const result = await request(
      `${mediaPath}/cover?revision=0`,

      {
        method: 'DELETE',
      }
    )

    assert.equal(result.status, 200)

    assert.equal(
      result.data.data.coverImage,
      null
    )

    assert.equal(
      stored.gallery.length,
      1
    )
  }
)

// ========================================
// FAILURE HANDLING
// ========================================

test(
  'Cloudinary failure does not modify database',
  async () => {
    cloudFailure = true

    const result = await uploadGallery()

    assert.equal(result.status, 502)

    assert.equal(
      stored.gallery.length,
      0
    )

    assert.equal(stored.__v, 0)
  }
)

test(
  'Concurrent modification during upload returns conflict',
  async () => {
    concurrentChange = true

    const result = await uploadGallery()

    assert.equal(result.status, 409)

    assert.equal(
      stored.gallery.length,
      0
    )
  }
)

test(
  'Unknown project returns 404',
  async () => {
    const result = await request(
      `/api/admin/projects/${missingId}/media`
    )

    assert.equal(result.status, 404)
  }
)

test(
  'Invalid project ID returns 400',
  async () => {
    const result = await request(
      '/api/admin/projects/invalid/media'
    )

    assert.equal(result.status, 400)
  }
)

test(
  'Dedicated media upload rate limiter returns 429',
  async () => {
    const path =
      `/limited/admin/projects/${projectId}/media/gallery`

    const first = await request(
      `${path}?revision=0`,

      {
        method: 'POST',

        body: imageForm(),
      }
    )

    assert.equal(first.status, 201)

    const second = await request(
      `${path}?revision=1`,

      {
        method: 'POST',

        body: imageForm(),
      }
    )

    assert.equal(second.status, 429)

    assert.equal(uploadCalls, 1)
  }
)