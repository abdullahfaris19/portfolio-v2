import {
  useCallback,
  useState,
} from 'react'

import {
  Link,
  useParams,
} from 'react-router-dom'

import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Pencil,
} from 'lucide-react'

import useAuth from '../../../hooks/useAuth'

import useAdminQuery from '../../../hooks/useAdminQuery'

import DashboardState from '../../../components/admin/DashboardState'

import PublicationBadge from '../../../components/admin/PublicationBadge'

import ProjectImageUploader from '../../../components/admin/media/ProjectImageUploader'

import ProjectMediaGallery from '../../../components/admin/media/ProjectMediaGallery'

import {
  getProjectMedia,
  getMediaError,
} from '../../../services/projectMediaService'

function MediaWorkspace({
  projectId,
  initialMedia,
  onRefresh,
}) {
  const {
    csrfToken,
    refreshSession,
  } = useAuth()

  const [media, setMedia] = useState(initialMedia)

  const [busy, setBusy] = useState(false)

  const [needsRefresh, setNeedsRefresh] = useState(false)

  const [success, setSuccess] = useState('')

  const [error, setError] = useState('')

  const archived =
    media.publicationStatus === 'archived'

  function handleUploaded(updatedMedia, target) {
    setMedia(updatedMedia)

    setError('')
    setNeedsRefresh(false)

    setSuccess(
      target === 'cover'
        ? 'Cover image uploaded successfully.'
        : 'Gallery image uploaded successfully.'
    )
  }

  function handleUploadFailed(uploadError) {
    setSuccess('')

    setError(getMediaError(uploadError))

    setNeedsRefresh(true)

    const status = uploadError?.response?.status

    if ([401, 403].includes(status)) {
      void refreshSession()
    }
  }

  function handleBusyChange(value) {
    setBusy(value)

    if (value) {
      setSuccess('')
      setError('')
    }
  }

  return (
    <>

      <div className="media-toolbar">

        <div className="media-toolbar-status">

          <PublicationBadge
            status={media.publicationStatus}
          />

          <span className="media-muted">
            Media revision: {media.revision}
          </span>

        </div>

        <div className="media-toolbar-actions">

          {!archived && !busy && (
            <Link
              to={`/admin/projects/${projectId}/edit`}
              className="cms-button"
            >
              <Pencil
                size={16}
                aria-hidden="true"
              />

              Edit project
            </Link>
          )}

          <button
            type="button"
            className="cms-button"
            onClick={onRefresh}
            disabled={busy}
          >
            <RefreshCw
              size={17}
              aria-hidden="true"
            />

            Refresh media
          </button>

        </div>

      </div>

      {archived && (
        <div
          className="media-alert media-alert-warning"
          role="status"
        >
          <AlertCircle
            size={19}
            aria-hidden="true"
          />

          <span>
            This project is archived. Media is read-only.
          </span>
        </div>
      )}

      {success && (
        <div
          className="media-alert media-alert-success"
          role="status"
        >
          <CheckCircle2
            size={19}
            aria-hidden="true"
          />

          <span>{success}</span>
        </div>
      )}

      {error && (
        <div
          className="media-alert media-alert-error"
          role="alert"
        >
          <AlertCircle
            size={19}
            aria-hidden="true"
          />

          <div>

            <strong>{error}</strong>

            {needsRefresh && (
              <p>
                Refresh media before attempting another
                upload.
              </p>
            )}

          </div>

        </div>
      )}

      {!archived && (
        <ProjectImageUploader
          projectId={projectId}
          media={media}
          csrfToken={csrfToken}
          disabled={needsRefresh}
          onUploaded={handleUploaded}
          onUploadFailed={handleUploadFailed}
          onBusyChange={handleBusyChange}
        />
      )}

      <ProjectMediaGallery media={media} />

    </>
  )
}

export default function AdminProjectMedia() {
  const { id } = useParams()

  const load = useCallback(
    (signal) => getProjectMedia(id, signal),
    [id]
  )

  const query = useAdminQuery(load, id)

  return (
    <main className="cms-dashboard project-manager media-manager">

      <Link
        to="/admin/projects"
        className="cms-link"
      >

        <ArrowLeft
          size={17}
          aria-hidden="true"
        />

        Back to projects

      </Link>

      <div className="cms-page-heading">

        <div>

          <h1>Project media</h1>

          <p>
            Upload cover images and screenshots for your
            portfolio.
          </p>

        </div>

      </div>

      <DashboardState
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
      />

      {query.data && (
        <MediaWorkspace
          key={id}
          projectId={id}
          initialMedia={query.data}
          onRefresh={query.reload}
        />
      )}

    </main>
  )
}