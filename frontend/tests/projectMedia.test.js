import test from 'node:test'

import assert from 'node:assert/strict'

import {
  MAX_IMAGE_BYTES,
  validateImageSelection,
  validateAltText,
  formatFileSize,
  getUploadPercent,
  canUploadTarget,
  getSafeMediaUrl,
} from '../src/utils/projectMedia.js'

function fakeFile(type, size = 1024) {
  return {
    name: 'test-image',
    type,
    size,
  }
}

test('JPEG images are accepted', () => {
  assert.equal(
    validateImageSelection([
      fakeFile('image/jpeg'),
    ]),
    ''
  )
})

test('PNG images are accepted', () => {
  assert.equal(
    validateImageSelection([
      fakeFile('image/png'),
    ]),
    ''
  )
})

test('WebP images are accepted', () => {
  assert.equal(
    validateImageSelection([
      fakeFile('image/webp'),
    ]),
    ''
  )
})

test('SVG images are rejected', () => {
  assert.notEqual(
    validateImageSelection([
      fakeFile('image/svg+xml'),
    ]),
    ''
  )
})

test('Non-image files are rejected', () => {
  assert.notEqual(
    validateImageSelection([
      fakeFile('application/pdf'),
    ]),
    ''
  )
})

test('Empty file selection is rejected', () => {
  assert.notEqual(
    validateImageSelection([]),
    ''
  )
})

test('Multiple selected images are rejected', () => {
  assert.notEqual(
    validateImageSelection([
      fakeFile('image/png'),
      fakeFile('image/jpeg'),
    ]),
    ''
  )
})

test('Empty images are rejected', () => {
  assert.notEqual(
    validateImageSelection([
      fakeFile('image/png', 0),
    ]),
    ''
  )
})

test('Oversized images are rejected', () => {
  assert.notEqual(
    validateImageSelection([
      fakeFile(
        'image/png',
        MAX_IMAGE_BYTES + 1
      ),
    ]),
    ''
  )
})

test('Images below the maximum size are accepted', () => {
  assert.equal(
    validateImageSelection([
      fakeFile(
        'image/png',
        MAX_IMAGE_BYTES - 1
      ),
    ]),
    ''
  )
})

test('Alternative text is optional', () => {
  assert.equal(
    validateAltText(''),
    ''
  )
})

test('Valid alternative text is accepted', () => {
  assert.equal(
    validateAltText('Project dashboard screenshot'),
    ''
  )
})

test('Oversized alternative text is rejected', () => {
  assert.notEqual(
    validateAltText('a'.repeat(251)),
    ''
  )
})

test('File sizes are formatted correctly', () => {
  assert.equal(formatFileSize(512), '512 B')

  assert.equal(
    formatFileSize(1024),
    '1.0 KB'
  )

  assert.equal(
    formatFileSize(1024 * 1024),
    '1.00 MB'
  )
})

test('Upload progress is calculated correctly', () => {
  assert.equal(
    getUploadPercent({
      loaded: 50,
      total: 100,
    }),
    50
  )
})

test('Upload progress is limited to 100 percent', () => {
  assert.equal(
    getUploadPercent({
      loaded: 200,
      total: 100,
    }),
    100
  )
})

test('Missing progress total returns null', () => {
  assert.equal(
    getUploadPercent({
      loaded: 50,
    }),
    null
  )
})

test('Draft projects accept cover uploads', () => {
  assert.equal(
    canUploadTarget({
      target: 'cover',
      publicationStatus: 'draft',
      galleryCount: 0,
      maxGalleryImages: 20,
    }),
    true
  )
})

test('Gallery accepts uploads below capacity', () => {
  assert.equal(
    canUploadTarget({
      target: 'gallery',
      publicationStatus: 'draft',
      galleryCount: 19,
      maxGalleryImages: 20,
    }),
    true
  )
})

test('Full galleries reject additional images', () => {
  assert.equal(
    canUploadTarget({
      target: 'gallery',
      publicationStatus: 'draft',
      galleryCount: 20,
      maxGalleryImages: 20,
    }),
    false
  )
})

test('Archived projects reject uploads', () => {
  assert.equal(
    canUploadTarget({
      target: 'cover',
      publicationStatus: 'archived',
      galleryCount: 0,
      maxGalleryImages: 20,
    }),
    false
  )
})

test('Unknown upload destinations are rejected', () => {
  assert.equal(
    canUploadTarget({
      target: 'unknown',
      publicationStatus: 'draft',
      galleryCount: 0,
      maxGalleryImages: 20,
    }),
    false
  )
})

test('Valid HTTPS image URLs are accepted', () => {
  const url = 'https://example.com/image.webp'

  assert.equal(
    getSafeMediaUrl(url),
    url
  )
})

test('Unsafe URL schemes are rejected', () => {
  assert.equal(
    getSafeMediaUrl('javascript:alert(1)'),
    ''
  )
})

test('Malformed image URLs are rejected', () => {
  assert.equal(
    getSafeMediaUrl('invalid-url'),
    ''
  )
})

test('URLs containing credentials are rejected', () => {
  assert.equal(
    getSafeMediaUrl(
      'https://test:password@example.com/image.webp'
    ),
    ''
  )
})