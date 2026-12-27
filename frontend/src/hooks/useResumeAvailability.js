
import {
  useEffect,
  useState,
} from 'react'

export default function useResumeAvailability(url) {
  const [result, setResult] = useState({
    url: null,
    status: 'idle',
    size: null,
  })

  useEffect(() => {
    if (!url) return

    const controller = new AbortController()

    async function checkResume() {
      try {
        const response = await fetch(url, {
          method: 'GET',

          headers: {
            Range: 'bytes=0-4',
          },

          signal: controller.signal,

          cache: 'no-cache',
        })

        if (!response.ok) {
          throw new Error('Resume unavailable')
        }

        const reader = response.body?.getReader()

        if (!reader) {
          throw new Error('Unable to read PDF')
        }

        const bytes = []

        try {
          while (bytes.length < 5) {
            const { value, done } =
              await reader.read()

            if (done) break

            if (value) {
              bytes.push(
                ...value.subarray(
                  0,
                  5 - bytes.length
                )
              )
            }
          }
        } finally {
          await reader.cancel().catch(() => {})
        }

        const signature =
          new TextDecoder().decode(
            new Uint8Array(bytes)
          )

        if (signature !== '%PDF-') {
          throw new Error('Invalid PDF document')
        }

        const contentRange =
          response.headers.get('content-range')

        const totalSize = contentRange
          ?.split('/')
          .at(-1)

        const contentLength =
          response.headers.get('content-length')

        const size = Number(
          totalSize ||
          (
            response.status === 200
              ? contentLength
              : null
          )
        )

        if (!controller.signal.aborted) {
          setResult({
            url,
            status: 'available',
            size:
              Number.isFinite(size) && size > 0
                ? size
                : null,
          })
        }

      } catch {
        if (!controller.signal.aborted) {
          setResult({
            url,
            status: 'unavailable',
            size: null,
          })
        }
      }
    }

    checkResume()

    return () => controller.abort()

  }, [url])

  if (!url) {
    return {
      status: 'disabled',
      size: null,
    }
  }

  if (result.url !== url) {
    return {
      status: 'loading',
      size: null,
    }
  }

  return result
}
