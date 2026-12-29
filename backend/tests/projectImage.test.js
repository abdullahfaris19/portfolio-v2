import test from 'node:test'

import assert from 'node:assert/strict'

import sharp from 'sharp'

import {
  MAX_IMAGE_BYTES,
  MAX_OUTPUT_DIMENSION,
  detectImageFormat,
  validateImageFile,
  optimizeProjectImage,
} from '../services/projectImageService.js'

// ========================================
// TEST IMAGE GENERATOR
// ========================================

async function createImage(
  format = 'png',
  width = 200,
  height = 100
) {
  const buffer = await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: '#2563eb',
    },
  })
    .toFormat(format)
    .toBuffer()

  return {
    buffer,

    mimetype: `image/${format}`,
  }
}

// ========================================
// FORMAT VALIDATION
// ========================================

for (const format of ['jpeg', 'png', 'webp']) {
  test(
    `Valid ${format} image is converted to WebP`,
    async () => {
      const file = await createImage(format)

      assert.equal(
        detectImageFormat(file.buffer),
        format
      )

      const result =
        await optimizeProjectImage(file)

      const metadata =
        await sharp(result.buffer).metadata()

      assert.equal(result.format, 'webp')
      assert.equal(metadata.format, 'webp')
      assert.equal(result.width, 200)
      assert.equal(result.height, 100)
    }
  )
}

// ========================================
// RESIZE VALIDATION
// ========================================

test(
  'Large image is resized without distortion',
  async () => {
    const file = await createImage(
      'png',
      2500,
      1250
    )

    const result =
      await optimizeProjectImage(file)

    assert.equal(
      result.width,
      MAX_OUTPUT_DIMENSION
    )

    assert.equal(result.height, 960)
  }
)

// ========================================
// MISSING FILE
// ========================================

test(
  'Missing image is rejected',
  () => {
    assert.throws(
      () => validateImageFile(undefined),

      {
        statusCode: 400,
      }
    )
  }
)

// ========================================
// FILE SIZE
// ========================================

test(
  'Oversized image is rejected',
  () => {
    const file = {
      mimetype: 'image/png',

      buffer: Buffer.alloc(
        MAX_IMAGE_BYTES + 1
      ),
    }

    assert.throws(
      () => validateImageFile(file),

      {
        statusCode: 413,
      }
    )
  }
)

// ========================================
// INVALID FILE CONTENT
// ========================================

test(
  'Fake image content is rejected',
  () => {
    const file = {
      mimetype: 'image/png',

      buffer: Buffer.from(
        'This is not an image.'
      ),
    }

    assert.throws(
      () => validateImageFile(file),

      {
        statusCode: 415,
      }
    )
  }
)

test(
  'Mismatched MIME type is rejected',
  async () => {
    const file = await createImage('png')

    file.mimetype = 'image/jpeg'

    assert.throws(
      () => validateImageFile(file),

      {
        statusCode: 415,
      }
    )
  }
)

test(
  'Corrupted image is rejected by decoder',
  async () => {
    const file = {
      mimetype: 'image/png',

      buffer: Buffer.from([
        0x89,
        0x50,
        0x4e,
        0x47,
        0x0d,
        0x0a,
        0x1a,
        0x0a,
        0x00,
        0x00,
        0x00,
        0x00,
      ]),
    }

    await assert.rejects(
      () => optimizeProjectImage(file),

      {
        statusCode: 400,
      }
    )
  }
)

test(
  'SVG uploads are rejected',
  () => {
    const file = {
      mimetype: 'image/svg+xml',

      buffer: Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"></svg>'
      ),
    }

    assert.throws(
      () => validateImageFile(file),

      {
        statusCode: 415,
      }
    )
  }
)