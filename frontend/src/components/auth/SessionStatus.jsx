import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

import useAuth from '../../hooks/useAuth'

export default function SessionStatus() {
  const {
    status,
    message,
    refreshSession,
  } = useAuth()

  const [retrying, setRetrying] = useState(false)

  const checking =
    status === 'checking' || retrying

  async function handleRetry() {
    setRetrying(true)

    try {
      await refreshSession()
    } finally {
      setRetrying(false)
    }
  }

  return (
    <section className="admin-session-state">

      <div className="admin-session-card">

        <div className="admin-security-icon">
          <ShieldCheck size={32} aria-hidden="true" />
        </div>

        {checking ? (
          <>
            <div
              className="admin-spinner"
              aria-hidden="true"
            />

            <h1>Verifying session</h1>

            <p role="status">
              Checking your administrator access...
            </p>
          </>
        ) : (
          <>
            <h1>Connection unavailable</h1>

            <p role="alert">
              {message || 'Unable to verify your session.'}
            </p>

            <button
              type="button"
              className="admin-primary-button"
              onClick={handleRetry}
            >
              Try again
            </button>

            <Link
              to="/"
              className="admin-text-link"
            >
              Return to portfolio
            </Link>
          </>
        )}

      </div>

    </section>
  )
}