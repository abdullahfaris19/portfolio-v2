import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

import {
  CloudUpload,
  Image,
  LoaderCircle,
  X,
  AlertCircle,
} from 'lucide-react'

import {
  IMAGE_ACCEPT,
  MAX_ALT_LENGTH,
  validateImageSelection,
  validateAltText,
  formatFileSize,
  getUploadPercent,
  canUploadTarget,
} from '../../../utils/projectMedia'

import {
  uploadProjectImage,
} from '../../../services/projectMediaService'

export default function ProjectImageUploader({
  projectId,
  media,
  csrfToken,
  disabled = false,
  onUploaded,
  onUploadFailed,
  onBusyChange,
}) {
  const inputId = useId()
  const altId = useId()
  const targetId = useId()

  const inputRef = useRef(null)
  const requestRef = useRef(null)
  const previewRef = useRef('')
  const dragDepth = useRef(0)

  const [selected, setSelected] = useState(null)

  const [target, setTarget] = useState('cover')

  const [alt, setAlt] = useState('')

  const [dragging, setDragging] = useState(false)

  const [uploading, setUploading] = useState(false)

  const [progress, setProgress] = useState(null)

  const [error, setError] = useState('')

  const [previewFailed, setPreviewFailed] = useState(false)

  const galleryCount = media.gallery.length

  const maxGalleryImages =
    media.limits?.maxGalleryImages ?? 20

  const galleryFull =
    galleryCount >= maxGalleryImages

  const locked =
    disabled ||
    uploading ||
    !csrfToken ||
    media.publicationStatus === 'archived'

  const targetAllowed = canUploadTarget({
    target,
    publicationStatus: media.publicationStatus,
    galleryCount,
    maxGalleryImages,
  })

  useEffect(() => {
    return () => {
      const request = requestRef.current

      requestRef.current = null

      request?.abort()

      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current)
      }
    }
  }, [])

  function clearSelection() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)

      previewRef.current = ''
    }

    setSelected(null)
    setPreviewFailed(false)
    setError('')
    setAlt('')

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  function selectFiles(files) {
    if (locked || requestRef.current) return

    const validationError =
      validateImageSelection(files)

    if (validationError) {
      setError(validationError)
      return
    }

    const file = Array.from(files)[0]

    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)
    }

    const previewUrl = URL.createObjectURL(file)

    previewRef.current = previewUrl

    setSelected({
      file,
      previewUrl,
    })

    setPreviewFailed(false)
    setError('')
  }

  function handleDragEnter(event) {
    event.preventDefault()

    if (locked) return

    dragDepth.current += 1

    setDragging(true)
  }

  function handleDragOver(event) {
    event.preventDefault()

    event.dataTransfer.dropEffect =
      locked ? 'none' : 'copy'
  }

  function handleDragLeave(event) {
    event.preventDefault()

    dragDepth.current = Math.max(
      0,
      dragDepth.current - 1
    )

    if (dragDepth.current === 0) {
      setDragging(false)
    }
  }

  function handleDrop(event) {
    event.preventDefault()

    dragDepth.current = 0

    setDragging(false)

    if (locked) return

    selectFiles(event.dataTransfer.files)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (
      locked ||
      !selected ||
      previewFailed ||
      !targetAllowed ||
      requestRef.current
    ) {
      return
    }

    const validationError =
      validateImageSelection([selected.file]) ||
      validateAltText(alt)

    if (validationError) {
      setError(validationError)
      return
    }

    if (target === 'cover' && media.coverImage) {
      const confirmed = window.confirm(
        'Replace the existing cover image?'
      )

      if (!confirmed) return
    }

    const controller = new AbortController()

    requestRef.current = controller

    setUploading(true)
    setProgress(null)
    setError('')

    onBusyChange?.(true)

    try {
      const updatedMedia = await uploadProjectImage({
        projectId,
        target,
        revision: media.revision,
        csrfToken,

        file: selected.file,

        alt,

        signal: controller.signal,

        onUploadProgress: (event) => {
          if (requestRef.current === controller) {
            setProgress(getUploadPercent(event))
          }
        },
      })

      if (requestRef.current !== controller) {
        return
      }

      onUploaded(updatedMedia, target)

      clearSelection()

      if (
        updatedMedia.gallery.length >=
        (updatedMedia.limits?.maxGalleryImages ?? 20)
      ) {
        setTarget('cover')
      }

    } catch (uploadError) {
      if (requestRef.current === controller) {
        onUploadFailed(uploadError)
      }

    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null

        setUploading(false)

        onBusyChange?.(false)
      }
    }
  }

  function cancelUpload() {
    requestRef.current?.abort()
  }

  return (
    <section className="cms-panel media-uploader">

      <div className="cms-panel-heading">

        <div>
          <h2>Upload image</h2>

          <p>
            Add a cover image or screenshot to your project.
          </p>
        </div>

        <CloudUpload
          size={25}
          aria-hidden="true"
        />

      </div>

      <form
        className="media-upload-form"
        onSubmit={handleSubmit}
        aria-busy={uploading}
      >

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          disabled={locked}
          onChange={(event) => {
            selectFiles(event.target.files)

            event.target.value = ''
          }}
        />

        <div
          className={[
            'media-dropzone',
            dragging ? 'is-dragging' : '',
            locked ? 'is-disabled' : '',
          ].join(' ')}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >

          <div className="media-upload-icon">
            <CloudUpload
              size={32}
              aria-hidden="true"
            />
          </div>

          <h3>Drag and drop an image</h3>

          <p>
            JPEG, PNG or WebP. Under 5 MiB.
          </p>

          <button
            type="button"
            className="project-button project-button-primary"
            disabled={locked}
            onClick={() => inputRef.current?.click()}
          >
            Browse files
          </button>

        </div>

        {selected && (
          <div className="media-preview">

            <div className="media-preview-image">

              {!previewFailed ? (
                <img
                  src={selected.previewUrl}
                  alt="Selected image preview"
                  onError={() => {
                    setPreviewFailed(true)
                    setError(
                      'This image could not be previewed. Select another image.'
                    )
                  }}
                />
              ) : (
                <Image
                  size={40}
                  aria-hidden="true"
                />
              )}

            </div>

            <div className="media-preview-details">

              <strong>
                {selected.file.name}
              </strong>

              <span>
                {formatFileSize(selected.file.size)}
              </span>

              <span className="media-muted">
                {selected.file.type}
              </span>

            </div>

            <button
              type="button"
              className="media-remove-button"
              aria-label="Remove selected image"
              disabled={uploading}
              onClick={clearSelection}
            >
              <X size={20} aria-hidden="true" />
            </button>

          </div>
        )}

        <div className="media-form-grid">

          <div className="media-field">

            <label htmlFor={targetId}>
              Upload destination
            </label>

            <select
              id={targetId}
              value={target}
              onChange={(event) => {
                setTarget(event.target.value)
              }}
              disabled={locked}
            >
              <option value="cover">
                Cover image
              </option>

              <option
                value="gallery"
                disabled={galleryFull}
              >
                Project gallery
                {galleryFull ? ' (full)' : ''}
              </option>
            </select>

          </div>

          <div className="media-field">

            <label htmlFor={altId}>
              Alternative text
            </label>

            <input
              id={altId}
              type="text"
              placeholder="Describe the project screenshot"
              value={alt}
              maxLength={MAX_ALT_LENGTH}
              disabled={locked}
              onChange={(event) => {
                setAlt(event.target.value)
              }}
            />

            <small>
              {alt.length}/{MAX_ALT_LENGTH} characters
            </small>

          </div>

        </div>

        {target === 'cover' && media.coverImage && (
          <p className="media-muted">
            Uploading a new cover will replace the current
            cover image reference.
          </p>
        )}

        {galleryFull && (
          <p className="media-muted">
            The gallery has reached its maximum capacity.
          </p>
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

            <span>{error}</span>
          </div>
        )}

        {uploading && (
          <div
            className="media-progress"
            aria-live="polite"
          >

            <div className="media-progress-heading">

              <span>
                {progress === 100
                  ? 'Optimizing and saving image...'
                  : 'Uploading image...'}
              </span>

              <strong>
                {progress === null
                  ? 'Please wait'
                  : `${progress}%`}
              </strong>

            </div>

            <progress
              aria-label="Image upload progress"
              max={100}
              value={progress ?? undefined}
            />

            <p className="media-muted">
              The image will be available after the server
              confirms the upload.
            </p>

          </div>
        )}

        <div className="media-actions">

          <button
            type="submit"
            className="project-button project-button-primary"
            disabled={
              locked ||
              !selected ||
              previewFailed ||
              !targetAllowed
            }
          >

            {uploading ? (
              <LoaderCircle
                className="media-spinner"
                size={18}
                aria-hidden="true"
              />
            ) : (
              <CloudUpload
                size={18}
                aria-hidden="true"
              />
            )}

            {uploading
              ? 'Uploading...'
              : 'Upload image'}

          </button>

          {uploading && (
            <button
              type="button"
              className="cms-button"
              onClick={cancelUpload}
            >
              Cancel
            </button>
          )}

        </div>

      </form>

    </section>
  )
}