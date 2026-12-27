import { useEffect, useState } from 'react'

import {
  Server,
  Database,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

import {
  getBackendHealth,
  getDatabaseReadiness,
} from '../../services/healthService'

// ========================================
// STATUS CONFIGURATION
// ========================================

const statusConfig = {
  loading: {
    label: 'Checking',
    description: 'Please wait...',
    icon: LoaderCircle,
    color: 'text-brand',
  },

  online: {
    label: 'Online',
    description: 'Connected',
    icon: CheckCircle2,
    color: 'text-brand',
  },

  ready: {
    label: 'Ready',
    description: 'Reachable',
    icon: CheckCircle2,
    color: 'text-brand',
  },

  offline: {
    label: 'Offline',
    description: 'Not connected',
    icon: XCircle,
    color: 'text-red-500',
  },

  unavailable: {
    label: 'Unavailable',
    description: 'Database not ready',
    icon: AlertCircle,
    color: 'text-amber-500',
  },

  unknown: {
    label: 'Unknown',
    description: 'Unable to verify',
    icon: AlertCircle,
    color: 'text-amber-500',
  },
}

// ========================================
// INDIVIDUAL SERVICE CARD
// ========================================

function ServiceCard({
  icon: Icon,
  title,
  status,
}) {
  const config =
    statusConfig[status] || statusConfig.unknown

  const StatusIcon = config.icon

  return (
    <div
      className="
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        p-4
        transition-colors
      "
    >
      <div className="mb-4 flex items-center justify-between">

        <div className="rounded-xl bg-[var(--color-glow)] p-3 text-brand">
          <Icon size={22} aria-hidden="true" />
        </div>

        <StatusIcon
          size={20}
          aria-hidden="true"
          className={`
            ${config.color}
            ${status === 'loading' ? 'animate-spin' : ''}
          `}
        />

      </div>

      <p className="text-sm text-subtle">
        {title}
      </p>

      <h4 className="mt-2 text-xl font-semibold">
        {config.label}
      </h4>

      <p className={`mt-2 text-xs ${config.color}`}>
        {config.description}
      </p>

    </div>
  )
}

// ========================================
// MAIN BACKEND STATUS COMPONENT
// ========================================

function BackendStatus() {
  const [apiStatus, setApiStatus] =
    useState('loading')

  const [databaseStatus, setDatabaseStatus] =
    useState('loading')

  const [details, setDetails] =
    useState(null)

  const [message, setMessage] =
    useState('Checking system status...')

  const [attempt, setAttempt] =
    useState(0)

  const [lastChecked, setLastChecked] =
    useState(null)

  const isLoading =
    apiStatus === 'loading' ||
    databaseStatus === 'loading'

  // ========================================
  // CHECK API AND DATABASE
  // ========================================

  useEffect(() => {
    const controller = new AbortController()

    const checkSystem = async () => {
      try {
        const health = await getBackendHealth(
          controller.signal
        )

        if (controller.signal.aborted) return

        if (!health.success) {
          throw new Error('API health check failed')
        }

        setApiStatus('online')
        setDetails(health.data)

      } catch {
        if (controller.signal.aborted) return

        setApiStatus('offline')
        setDatabaseStatus('unknown')
        setDetails(null)

        setMessage(
          'Unable to connect to the backend API.'
        )

        setLastChecked(new Date())

        return
      }

      try {
        const readiness =
          await getDatabaseReadiness(
            controller.signal
          )

        if (controller.signal.aborted) return

        const database =
          readiness.data?.database

        const isReady =
          readiness.success === true &&
          readiness.data?.status === 'ready' &&
          database?.connected === true &&
          database?.reachable === true

        if (isReady) {
          setDatabaseStatus('ready')

          setMessage(
            'All systems operational'
          )
        } else {
          setDatabaseStatus('unavailable')

          setMessage(
            'API online, but database is unavailable.'
          )
        }

      } catch {
        if (controller.signal.aborted) return

        setDatabaseStatus('unknown')

        setMessage(
          'API online, but database readiness could not be verified.'
        )
      }

      if (!controller.signal.aborted) {
        setLastChecked(new Date())
      }
    }

    void checkSystem()

    return () => controller.abort()
  }, [attempt])

  // ========================================
  // RETRY CONNECTION
  // ========================================

  const handleRetry = () => {
    setApiStatus('loading')
    setDatabaseStatus('loading')
    setDetails(null)
    setLastChecked(null)

    setMessage('Checking system status...')

    setAttempt((previous) => previous + 1)
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className="glass-card p-5 sm:p-6"
      aria-label="Development system status"
      aria-busy={isLoading}
    >

      {/* Header */}

      <div className="flex flex-wrap items-center gap-4">

        <div className="rounded-xl bg-[var(--color-glow)] p-3 text-brand">
          <Server size={26} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="text-xl font-semibold">
            System Status
          </h3>

          <p
            className="mt-1 text-sm text-subtle"
            role="status"
          >
            {message}
          </p>

        </div>

        <button
          type="button"
          onClick={handleRetry}
          disabled={isLoading}
          aria-label="Check system status again"
          title="Refresh system status"
          className="
            rounded-xl
            border border-[var(--color-border)]
            p-3
            text-subtle
            transition-colors
            hover:text-brand
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <RefreshCw
            size={18}
            aria-hidden="true"
            className={
              isLoading ? 'animate-spin' : ''
            }
          />
        </button>

      </div>

      {/* Service cards */}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

        <ServiceCard
          icon={Server}
          title="Express API"
          status={apiStatus}
        />

        <ServiceCard
          icon={Database}
          title="MongoDB Atlas"
          status={databaseStatus}
        />

      </div>

      {/* API information */}

      {details && (
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-5">

          <div>
            <p className="text-xs text-subtle">
              API version
            </p>

            <p className="mt-1 font-mono text-sm">
              {details.version || 'Unknown'}
            </p>
          </div>

          <div>
            <p className="text-xs text-subtle">
              Environment
            </p>

            <p className="mt-1 font-mono text-sm capitalize">
              {details.environment || 'Unknown'}
            </p>
          </div>

        </div>
      )}

      {/* Footer */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-4">

        <span className="font-mono text-xs text-subtle">
          Development diagnostics
        </span>

        {lastChecked && (
          <span className="font-mono text-xs text-subtle">
            Checked: {lastChecked.toLocaleTimeString()}
          </span>
        )}

      </div>

    </section>
  )
}

export default BackendStatus