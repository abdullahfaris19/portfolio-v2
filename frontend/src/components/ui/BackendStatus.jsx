
import { useEffect, useState } from 'react'

import {
  Server,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import {
  getBackendHealth,
} from '../../services/healthService'

function BackendStatus() {
  const [status, setStatus] = useState('loading')

  const [message, setMessage] = useState(
    'Connecting to backend...'
  )

  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const checkBackend = async () => {
      try {
        const data = await getBackendHealth(
          controller.signal
        )

        if (controller.signal.aborted) return

        if (!data.success) {
          throw new Error('Health check failed')
        }

        setStatus('connected')
        setMessage(data.message)
      } catch {
        if (controller.signal.aborted) return

        setStatus('disconnected')
        setMessage('Unable to connect to backend')
      }
    }

    checkBackend()

    return () => controller.abort()
  }, [attempt])

  const handleRetry = () => {
    setStatus('loading')
    setMessage('Connecting to backend...')
    setAttempt((previous) => previous + 1)
  }

  return (
    <div className="glass-card p-5">

      <div className="flex flex-wrap items-center gap-4">

        <div className="rounded-xl bg-[var(--color-glow)] p-3 text-brand">
          <Server size={24} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="text-lg font-semibold">
            Backend API
          </h3>

          <p
            className="mt-1 text-sm text-subtle"
            role="status"
          >
            {message}
          </p>

        </div>

        {status === 'loading' && (
          <LoaderCircle
            size={22}
            className="animate-spin text-brand"
            aria-hidden="true"
          />
        )}

        {status === 'connected' && (
          <CheckCircle2
            size={22}
            className="text-brand"
            aria-hidden="true"
          />
        )}

        {status === 'disconnected' && (
          <XCircle
            size={22}
            className="text-red-500"
            aria-hidden="true"
          />
        )}

        <button
          type="button"
          onClick={handleRetry}
          disabled={status === 'loading'}
          aria-label="Check backend connection again"
          className="rounded-lg border border-[var(--color-border)] p-2 text-subtle transition-colors hover:text-brand disabled:opacity-50"
        >
          <RefreshCw size={18} aria-hidden="true" />
        </button>

      </div>

    </div>
  )
}

export default BackendStatus
