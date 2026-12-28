import {
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

export default function DashboardState({
  loading,
  error,
  onRetry,
}) {
  if (loading) {
    return (
      <div
        className="cms-loading"
        role="status"
      >

        <p className="cms-muted">
          Loading portfolio data...
        </p>

        <div
          className="cms-skeleton-grid"
          aria-hidden="true"
        >
          <div className="cms-skeleton" />
          <div className="cms-skeleton" />
          <div className="cms-skeleton" />
          <div className="cms-skeleton" />
        </div>

      </div>
    )
  }

  if (error) {
    return (
      <div className="cms-state-card">

        <AlertCircle
          size={30}
          aria-hidden="true"
        />

        <h2>Unable to load data</h2>

        <p role="alert">{error}</p>

        <button
          type="button"
          className="cms-button"
          onClick={onRetry}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Try again
        </button>

      </div>
    )
  }

  return null
}