import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import useAuth from './useAuth'

import {
  getAuthErrorStatus,
} from '../services/authService'

export default function useAdminQuery(
  load,
  key = 'default'
) {
  const { refreshSession } = useAuth()

  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)

  const requestKey = `${key}:${revision}`

  useEffect(() => {
    const controller = new AbortController()

    let active = true

    async function fetchData() {
      try {
        const data = await load(
          controller.signal
        )

        if (!active) return

        setResult({
          key: requestKey,
          data,
          error: '',
        })

      } catch (error) {
        if (!active) return

        const status =
          getAuthErrorStatus(error)

        if ([401, 403].includes(status)) {
          void refreshSession()
        }

        setResult({
          key: requestKey,
          data: null,

          error:
            status === 401
              ? 'Your session could not be verified.'
              : status === 403
                ? 'You do not have permission to access this resource.'
                : 'Unable to retrieve data. Please try again.',
        })
      }
    }

    const timer = window.setTimeout(() => {
      void fetchData()
    }, 0)

    return () => {
      active = false

      window.clearTimeout(timer)

      controller.abort()
    }

  }, [
    load,
    requestKey,
    refreshSession,
  ])

  const reload = useCallback(() => {
    setRevision(
      (previous) => previous + 1
    )
  }, [])

  const current =
    result?.key === requestKey
      ? result
      : null

  return {
    data: current?.data ?? null,

    error: current?.error ?? '',

    loading: !current,

    reload,
  }
}