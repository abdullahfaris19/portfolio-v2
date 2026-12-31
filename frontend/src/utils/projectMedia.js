if (file.size >= MAX_IMAGE_BYTES) {
  return 'The image must be smaller than 4 MiB.'
}
export const MAX_ALT_LENGTH = 250

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')

export function validateImageSelection(files) {
  const selected = Array.from(files || [])

  if (selected.length === 0) {
    return 'Please select an image.'
  }

  if (selected.length !== 1) {
    return 'Please select one image at a time.'
  }

  const file = selected[0]

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG and WebP images are supported.'
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return 'The selected image is empty or invalid.'
  }

  if (file.size >= MAX_IMAGE_BYTES) {
    return 'The image must be smaller than 5 MiB.'
  }

  return ''
}

export function validateAltText(alt) {
  if (typeof alt !== 'string') {
    return 'Alternative text must be text.'
  }

  if (alt.trim().length > MAX_ALT_LENGTH) {
    return `Alternative text cannot exceed ${MAX_ALT_LENGTH} characters.`
  }

  return ''
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return 'Unknown size'
  }

  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function getUploadPercent(event) {
  const loaded = event?.loaded
  const total = event?.total

  if (
    !Number.isFinite(loaded) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    loaded < 0
  ) {
    return null
  }

  return Math.min(
    100,
    Math.floor((loaded / total) * 100)
  )
}

export function canUploadTarget({
  target,
  publicationStatus,
  galleryCount,
  maxGalleryImages,
}) {
  if (publicationStatus === 'archived') {
    return false
  }

  if (target === 'cover') {
    return true
  }

  if (target === 'gallery') {
    return (
      Number.isInteger(galleryCount) &&
      Number.isInteger(maxGalleryImages) &&
      galleryCount >= 0 &&
      galleryCount < maxGalleryImages
    )
  }

  return false
}

export function getSafeMediaUrl(value) {
  if (typeof value !== 'string' || !value) {
    return ''
  }

  try {
    const url = new URL(value)

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return ''
    }

    return url.href
  } catch {
    return ''
  }
}

export function createGalleryOrder(
  count,
  fromIndex,
  toIndex
) {
  if (
    !Number.isInteger(count) ||
    count < 2 ||
    !Number.isInteger(fromIndex) ||
    !Number.isInteger(toIndex) ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= count ||
    toIndex >= count ||
    fromIndex === toIndex
  ) {
    return null
  }

  const order = Array.from(
    { length: count },
    (_, index) => index
  )

  const [moved] = order.splice(fromIndex, 1)

  order.splice(toIndex, 0, moved)

  return order
}

export function isGalleryOrder(order) {
  if (
    !Array.isArray(order) ||
    order.length < 2
  ) {
    return false
  }

  if (new Set(order).size !== order.length) {
    return false
  }

  return order.every(
    (index) =>
      Number.isInteger(index) &&
      index >= 0 &&
      index < order.length
  )
}