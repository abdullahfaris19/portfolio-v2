import {
  LoaderCircle,
  AlertCircle,
  Code2,
} from 'lucide-react'

function TechnologyContentFeedback({
  loading,
  error,
  onRetry,
}) {

  // ====================================
  // LOADING STATE
  // ====================================

  if (loading) {
    return (
      <div
        className="technology-content-feedback"
        role="status"
      >

        <LoaderCircle
          className="technology-feedback-icon technology-feedback-spinner"
          aria-hidden="true"
        />

        <h3>Loading technologies</h3>

        <p>
          Fetching the latest technology stack...
        </p>

      </div>
    )
  }

  // ====================================
  // ERROR STATE
  // ====================================

  if (error) {
    return (
      <div
        className="technology-content-feedback"
        role="alert"
      >

        <AlertCircle
          className="technology-feedback-icon"
          aria-hidden="true"
        />

        <h3>Unable to load technologies</h3>

        <p>
          Please check your connection and try again.
        </p>

        <button
          type="button"
          className="technology-filter"
          onClick={onRetry}
        >
          Try again
        </button>

      </div>
    )
  }

  // ====================================
  // EMPTY STATE
  // ====================================

  return (
    <div
      className="technology-content-feedback"
      role="status"
    >

      <Code2
        className="technology-feedback-icon"
        aria-hidden="true"
      />

      <h3>No published technologies yet</h3>

      <p>
        Check back later for updates to my technology stack.
      </p>

    </div>
  )
}

export default TechnologyContentFeedback