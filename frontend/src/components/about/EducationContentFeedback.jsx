import {
  GraduationCap,
  Award,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

function EducationContentFeedback({

  loading = false,

  error = null,

  reload,

  qualifications = false,

}) {

  if (loading) {

    return (
      <div
        className="about-panel education-content-feedback"
        role="status"
      >

        <LoaderCircle
          size={36}
          className="education-loading-spinner"
          aria-hidden="true"
        />

        <h3>Loading academic information</h3>

        <p>
          Fetching the latest education records...
        </p>

      </div>
    )
  }

  if (error) {

    return (
      <div
        className="about-panel education-content-feedback"
        role="alert"
      >

        <AlertCircle
          size={36}
          aria-hidden="true"
        />

        <h3>Unable to load academic information</h3>

        <p>
          Please check your connection and try again.
        </p>

        <button
          type="button"
          className="education-content-button"
          onClick={reload}
        >
          Try again
        </button>

      </div>
    )
  }

  const Icon =
    qualifications
      ? Award
      : GraduationCap

  return (
    <div
      className="about-panel education-content-feedback"
      role="status"
    >

      <Icon
        size={36}
        aria-hidden="true"
      />

      <h3>
        {qualifications
          ? 'No completed qualifications yet'
          : 'No published education yet'}
      </h3>

      <p>
        Academic information will be updated here.
      </p>

    </div>
  )
}

export default EducationContentFeedback