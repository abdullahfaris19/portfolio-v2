import {
  useCallback,
  useEffect,
  useRef,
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
  LoaderCircle,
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
  modifyProjectMedia,
  getMediaMutationError,
} from '../../../services/projectMediaService'

const SUCCESS_MESSAGES = {
  'cover-from-gallery':
    'Gallery image is now the project cover.',

  'cover-alt':
    'Cover alternative text updated.',

  'gallery-alt':
    'Gallery alternative text updated.',

  'gallery-order':
    'Gallery image order saved.',

  'remove-cover':
    'Cover image removed from the project.',

  'remove-gallery':
    'Image removed from the project gallery.',
}

function MediaWorkspace({
  projectId,
  initialMedia,
  onRefresh,
}) {
  const {
    csrfToken,
    refreshSession,
  } = useAuth()

  const mutationRef = useRef(null)

  const busyRef = useRef(false)

  const [media, setMedia] = useState(initialMedia)

  const [busy, setBusy] = useState(false)

  const [saving, setSaving] = useState(false)

  const [needsRefresh, setNeedsRefresh] = useState(false)

  const [success, setSuccess] = useState('')

  const [error, setError] = useState('')

  const archived =
    media.publicationStatus === 'archived'

  useEffect(() => {
    return () => {
      const request = mutationRef.current

      mutationRef.current = null

      request?.abort()
    }
  }, [])

  function handleBusyChange(value) {
    busyRef.current = value

    setBusy(value)

    if (value) {
      setSuccess('')
      setError('')
    }
  }

  function refreshAuthentication(requestError) {
    const status = requestError?.response?.status

    if ([401, 403].includes(status)) {
      void refreshSession()
    }
  }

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

    refreshAuthentication(uploadError)
  }

  async function handleMediaAction(action) {
    if (
      busyRef.current ||
      archived ||
      needsRefresh ||
      !csrfToken
    ) {
      return false
    }

    const controller = new AbortController()

    mutationRef.current = controller

    handleBusyChange(true)

    setSaving(true)

    try {
      const updatedMedia = await modifyProjectMedia({
        projectId,

        revision: media.revision,

        csrfToken,

        action,

        signal: controller.signal,
      })

      if (mutationRef.current !== controller) {
        return false
      }

      setMedia(updatedMedia)

      setNeedsRefresh(false)

      setSuccess(
        SUCCESS_MESSAGES[action.type] ||
        'Project media updated successfully.'
      )

      return true

    } catch (mutationError) {
      if (mutationRef.current !== controller) {
        return false
      }

      setError(
        getMediaMutationError(mutationError)
      )

      setNeedsRefresh(true)

      refreshAuthentication(mutationError)

      return false

    } finally {
      if (mutationRef.current === controller) {
        mutationRef.current = null

        setSaving(false)

        handleBusyChange(false)
      }
    }
  }

  const galleryDisabled =
    busy ||
    needsRefresh ||
    !csrfToken

  return (
    <>

      {/* Toolbar */}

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

      {/* Archived project protection */}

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

      {/* Success feedback */}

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

      {/* Error feedback */}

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
                operation.
              </p>
            )}

          </div>

        </div>
      )}

      {/* Saving indicator */}

      {saving && (
        <div
          className="media-saving-indicator"
          role="status"
        >

          <LoaderCircle
            size={18}
            className="media-spinner"
            aria-hidden="true"
          />

          Saving project media...

        </div>
      )}

      {/* Preserve the existing image uploader */}

      {!archived && (
        <ProjectImageUploader
          projectId={projectId}
          media={media}
          csrfToken={csrfToken}
          disabled={busy || needsRefresh}
          onUploaded={handleUploaded}
          onUploadFailed={handleUploadFailed}
          onBusyChange={handleBusyChange}
        />
      )}

      {/* Advanced media gallery */}

      <ProjectMediaGallery
        media={media}
        disabled={galleryDisabled}
        readOnly={archived}
        onAction={handleMediaAction}
      />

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
    <div className="cms-dashboard project-manager media-manager">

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
            Upload and organize your project cover and
            gallery images.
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

    </div>
  )
}