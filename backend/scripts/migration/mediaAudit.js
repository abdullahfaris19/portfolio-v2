import {
  realpath,
  stat,
} from 'node:fs/promises'

import path from 'node:path'

// ======================================
// READ-ONLY MEDIA INSPECTION
// ======================================

export async function inspectMedia(
  value,

  publicRoot
) {

  if (
    typeof value !== 'string'
    || !value.trim()
  ) {
    return 'MISSING_REFERENCE'
  }

  const raw =
    value.trim()

  // ====================================
  // EXTERNAL MEDIA URL
  // ====================================

  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) {

    try {

      const url =
        new URL(raw)

      return url.protocol === 'https:'

        && !url.username

        && !url.password

          ? 'HTTPS_REVIEW'

          : 'UNSAFE_OR_UNSUPPORTED_URL'

    } catch {

      return 'UNSAFE_OR_UNSUPPORTED_URL'
    }
  }

  // ====================================
  // LOCAL PATH VALIDATION
  // ====================================

  if (

    path.isAbsolute(raw)

    || raw.includes('\\')

    || raw.split('/').includes('..')

    || /[?#%]/.test(raw)

  ) {

    return 'UNSAFE_LOCAL_PATH'
  }

  function inside(root, file) {

    const relative =
      path.relative(root, file)

    return relative !== ''

      && relative !== '..'

      && !relative.startsWith(
        `..${path.sep}`
      )

      && !path.isAbsolute(relative)
  }

  // ====================================
  // CHECK LOCAL FILE AVAILABILITY
  // ====================================

  try {

    const root =
      await realpath(publicRoot)

    const candidate =
      path.resolve(root, raw)

    if (!inside(root, candidate)) {

      return 'UNSAFE_LOCAL_PATH'
    }

    const actual =
      await realpath(candidate)

    if (!inside(root, actual)) {

      return 'UNSAFE_LOCAL_PATH'
    }

    const details =
      await stat(actual)

    return details.isFile()

      ? 'LOCAL_UPLOAD_REQUIRED'

      : 'MISSING_FILE'

  } catch (error) {

    if (

      error.code === 'ENOENT'

      || error.code === 'ENOTDIR'

    ) {

      return 'MISSING_FILE'
    }

    throw error
  }
}