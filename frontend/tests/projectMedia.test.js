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
  createGalleryOrder,
isGalleryOrder,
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


test('Gallery image can move to the first position', () => {
  assert.deepEqual(
    createGalleryOrder(3, 2, 0),
    [2, 0, 1]
  )
})

test('Gallery image can move to the last position', () => {
  assert.deepEqual(
    createGalleryOrder(3, 0, 2),
    [1, 2, 0]
  )
})

test('Adjacent gallery images can be reordered', () => {
  assert.deepEqual(
    createGalleryOrder(4, 1, 2),
    [0, 2, 1, 3]
  )
})

test('Moving an image to its current position is ignored', () => {
  assert.equal(
    createGalleryOrder(3, 1, 1),
    null
  )
})

test('Invalid source index is rejected', () => {
  assert.equal(
    createGalleryOrder(3, -1, 0),
    null
  )
})

test('Invalid destination index is rejected', () => {
  assert.equal(
    createGalleryOrder(3, 0, 3),
    null
  )
})

test('A single-image gallery cannot be reordered', () => {
  assert.equal(
    createGalleryOrder(1, 0, 0),
    null
  )
})

test('A valid gallery permutation is accepted', () => {
  assert.equal(
    isGalleryOrder([2, 0, 1]),
    true
  )
})

test('Duplicate gallery indexes are rejected', () => {
  assert.equal(
    isGalleryOrder([0, 0, 1]),
    false
  )
})

test('Out-of-range gallery indexes are rejected', () => {
  assert.equal(
    isGalleryOrder([0, 1, 4]),
    false
  )
})

test('Non-integer gallery indexes are rejected', () => {
  assert.equal(
    isGalleryOrder([0, 1.5, 2]),
    false
  )
})

test('Empty gallery orders are rejected', () => {
  assert.equal(
    isGalleryOrder([]),
    false
  )
})