import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  buildPublicRequest,
  PublicContentError,
  publicContentService,
} from '../services/publicContentService.js'

function normalizeError(error) {
  if (error instanceof PublicContentError) {
    return {
      kind: error.kind,
      message: error.message,
      status: error.status,
    }
  }

  if (error?.name === 'AbortError') {
    return {
      kind: 'cancelled',
      message: 'The content request was cancelled.',
      status: null,
    }
  }

  return {
    kind: 'unknown',
    message: 'Unable to load content. Please try again.',
    status: null,
  }
}

function isEmptyData(data) {
  if (Array.isArray(data)) {
    return data.length === 0
  }

  if (Array.isArray(data?.items)) {
    return data.items.length === 0
  }

  if (Array.isArray(data?.groups)) {
    return data.total === 0
  }

  return false
}

export default function usePublicContent(
  resource,
  params = {}
) {
  let parametersKey = null
  let validationError = null

  try {
    const request = buildPublicRequest(
      resource,
      params
    )

    parametersKey = JSON.stringify(
      request.params
    )

  } catch (error) {
    validationError = normalizeError(error)
  }

  const [revision, setRevision] =
    useState(0)

  const [result, setResult] =
    useState(null)

  // Only changes in actual query parameters
  // trigger a new request.
  const request = useMemo(() => {
    if (parametersKey === null) {
      return null
    }

    return {
      resource,

      params: JSON.parse(parametersKey),

      revision,
    }

  }, [
    resource,
    parametersKey,
    revision,
  ])

  // ======================================
  // LOAD PUBLIC CONTENT
  // ======================================

  useEffect(() => {
    if (!request) return

    let active = true

    publicContentService
      .get(
        request.resource,
        request.params
      )
      .then((data) => {
        if (!active) return

        setResult({
          request,
          data,
          error: null,
        })
      })
      .catch((error) => {
        if (!active) return

        setResult({
          request,
          data: null,

          error: normalizeError(error),
        })
      })

    // Stop obsolete components from applying
    // request results. The shared GET can still
    // complete for other mounted components.
    return () => {
      active = false
    }

  }, [request])

  // ======================================
  // MANUAL REFRESH
  // ======================================

  const reload = useCallback(() => {
    if (parametersKey === null) {
      return
    }

    publicContentService.evict(
      resource,
      JSON.parse(parametersKey)
    )

    setRevision(
      (previous) => previous + 1
    )

  }, [
    resource,
    parametersKey,
  ])

  // ======================================
  // WINDOW-FOCUS REVALIDATION
  // ======================================

  useEffect(() => {
    if (parametersKey === null) {
      return
    }

    const queryParams = JSON.parse(
      parametersKey
    )

    function revalidate() {
      if (
        document.visibilityState === 'hidden'
      ) {
        return
      }

      if (
        !publicContentService.isFresh(
          resource,
          queryParams
        )
      ) {
        setRevision(
          (previous) => previous + 1
        )
      }
    }

    window.addEventListener(
      'focus',
      revalidate
    )

    document.addEventListener(
      'visibilitychange',
      revalidate
    )

    return () => {
      window.removeEventListener(
        'focus',
        revalidate
      )

      document.removeEventListener(
        'visibilitychange',
        revalidate
      )
    }

  }, [
    resource,
    parametersKey,
  ])

  // ======================================
  // DERIVED REQUEST STATE
  // ======================================

  const current =
    request
    && result?.request === request
      ? result
      : null

  const error =
    validationError
    || current?.error
    || null

  const data = current?.data ?? null

  const loading =
    Boolean(request)
    && !current
    && !error

  const empty =
    Boolean(current)
    && !error
    && isEmptyData(data)

  const status =
    error
      ? 'error'
      : loading
        ? 'loading'
        : empty
          ? 'empty'
          : 'success'

  return {
    data,
    error,
    loading,
    empty,
    status,

    notFound:
      error?.kind === 'not-found',

    reload,
  }
}