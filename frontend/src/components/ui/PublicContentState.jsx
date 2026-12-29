import {
  AlertCircle,
  FolderOpen,
  RefreshCw,
} from 'lucide-react'

import '../../styles/public-content-state.css'

function ContentSkeleton({
  count = 3,
}) {
  const total = Number.isInteger(count)
    ? Math.min(Math.max(count, 1), 6)
    : 3

  return (
    <div
      className="public-content-loading"
      role="status"
      aria-busy="true"
      aria-label="Loading portfolio content"
    >
      <span className="public-content-sr-only">
        Loading portfolio content...
      </span>

      <div
        className="public-skeleton-grid"
        aria-hidden="true"
      >
        {Array.from(
          { length: total },
          (_, index) => (
            <div
              key={index}
              className="public-skeleton-card"
            >
              <div
                className="public-skeleton public-skeleton-cover"
              />

              <div
                className="public-skeleton public-skeleton-heading"
              />

              <div
                className="public-skeleton public-skeleton-line"
              />

              <div
                className="public-skeleton public-skeleton-line public-skeleton-short"
              />
            </div>
          )
        )}
      </div>
    </div>
  )
}

export default function PublicContentState({
  loading = false,

  error = null,

  empty = false,

  onRetry,

  skeletonCount = 3,

  emptyTitle = 'No content available yet',

  emptyMessage =
    'Published content will appear here when available.',
}) {
  if (loading) {
    return (
      <ContentSkeleton
        count={skeletonCount}
      />
    )
  }

  if (error) {
    const notFound =
      error.kind === 'not-found'

    return (
      <div
        className="public-content-state public-content-error"
        role="alert"
      >
        <AlertCircle
          size={36}
          aria-hidden="true"
        />

        <h3>
          {notFound
            ? 'Content not available'
            : 'Unable to load content'}
        </h3>

        <p>
          {error.message
            || 'Please try again later.'}
        </p>

        {typeof onRetry === 'function'
          && !['query', 'config'].includes(
            error.kind
          )
          && (
            <button
              type="button"
              className="public-content-retry"
              onClick={onRetry}
            >
              <RefreshCw
                size={17}
                aria-hidden="true"
              />

              Try again
            </button>
          )}
      </div>
    )
  }

  if (empty) {
    return (
      <div
        className="public-content-state"
        role="status"
      >
        <FolderOpen
          size={36}
          aria-hidden="true"
        />

        <h3>{emptyTitle}</h3>

        <p>{emptyMessage}</p>
      </div>
    )
  }

  return null
}