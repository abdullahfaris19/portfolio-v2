import {
  useId,
  useRef,
  useState,
} from 'react'

import {
  Image,
  Images,
  ExternalLink,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  GripVertical,
  X,
  Maximize2,
} from 'lucide-react'

import {
  MAX_ALT_LENGTH,
  getSafeMediaUrl,
  validateAltText,
  createGalleryOrder,
} from '../../../utils/projectMedia'

function MediaImageCard({
  image,
  label,
  index,
  isCover = false,
  readOnly,
  disabled,
  onAction,
  onPreview,
  onMove,
  galleryCount = 0,
}) {
  const altId = useId()

  const [failed, setFailed] = useState(false)

  const [editing, setEditing] = useState(false)

  const [draftAlt, setDraftAlt] = useState('')

  const [error, setError] = useState('')

  const safeUrl = getSafeMediaUrl(image?.url)

  const locked = disabled || readOnly

  function startEditing() {
    setDraftAlt(image.alt || '')
    setError('')
    setEditing(true)
  }

  async function saveAlt(event) {
    event.preventDefault()

    if (locked) return

    const validationError = validateAltText(draftAlt)

    if (validationError) {
      setError(validationError)
      return
    }

    const saved = await onAction({
      type: isCover ? 'cover-alt' : 'gallery-alt',
      index,
      alt: draftAlt,
    })

    if (saved) {
      setEditing(false)
      setError('')
    }
  }

  function removeImage() {
    if (locked) return

    const confirmed = window.confirm(
      isCover
        ? 'Remove this cover image from the project?'
        : 'Remove this image from the project gallery?'
    )

    if (!confirmed) return

    void onAction({
      type: isCover
        ? 'remove-cover'
        : 'remove-gallery',

      index,
    })
  }

  function makeCover() {
    if (locked) return

    const confirmed = window.confirm(
      'Set this gallery image as the project cover?'
    )

    if (!confirmed) return

    void onAction({
      type: 'cover-from-gallery',
      index,
    })
  }

  return (
    <article className="media-image-card">

      <div className="media-image-frame">

        {safeUrl && !failed ? (
          <button
            type="button"
            className="media-preview-trigger"
            aria-label={`Preview ${label}`}
            onClick={() => onPreview(image, label)}
          >

            <img
              src={safeUrl}
              alt={image.alt || label}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setFailed(true)}
            />

            <span className="media-expand-icon">
              <Maximize2
                size={17}
                aria-hidden="true"
              />
            </span>

          </button>
        ) : (
          <div className="media-image-fallback">

            <Image
              size={35}
              aria-hidden="true"
            />

            <span>Image unavailable</span>

          </div>
        )}

      </div>

      <div className="media-image-details">

        <strong>{label}</strong>

        {image.alt ? (
          <p>{image.alt}</p>
        ) : (
          <p className="media-muted">
            No alternative text
          </p>
        )}

        <div className="media-image-metadata">

          <span>
            {image.width && image.height
              ? `${image.width} × ${image.height}`
              : 'Dimensions unavailable'}
          </span>

          {image.format && (
            <span className="media-format">
              {image.format.toUpperCase()}
            </span>
          )}

        </div>

        {safeUrl && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-link"
          >
            View original

            <ExternalLink
              size={14}
              aria-hidden="true"
            />
          </a>
        )}

        {!readOnly && (
          <>

            <div className="media-card-actions">

              <button
                type="button"
                className="media-card-button"
                disabled={locked}
                onClick={startEditing}
              >
                <Pencil
                  size={15}
                  aria-hidden="true"
                />

                Edit alt text
              </button>

              {!isCover && (
                <button
                  type="button"
                  className="media-card-button"
                  disabled={locked}
                  onClick={makeCover}
                >
                  <Image
                    size={15}
                    aria-hidden="true"
                  />

                  Set cover
                </button>
              )}

              <button
                type="button"
                className="media-card-button media-card-danger"
                disabled={locked}
                onClick={removeImage}
              >
                <Trash2
                  size={15}
                  aria-hidden="true"
                />

                Remove
              </button>

            </div>

            {!isCover && galleryCount > 1 && (
              <div className="media-order-actions">

                <button
                  type="button"
                  className="media-card-button"
                  aria-label={`Move ${label} up`}
                  disabled={locked || index === 0}
                  onClick={() => onMove(index, index - 1)}
                >
                  <ChevronUp
                    size={17}
                    aria-hidden="true"
                  />

                  Up
                </button>

                <button
                  type="button"
                  className="media-card-button"
                  aria-label={`Move ${label} down`}
                  disabled={
                    locked ||
                    index === galleryCount - 1
                  }
                  onClick={() => onMove(index, index + 1)}
                >
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                  />

                  Down
                </button>

              </div>
            )}

          </>
        )}

        {editing && !readOnly && (
          <form
            className="media-alt-editor"
            onSubmit={saveAlt}
          >

            <label htmlFor={altId}>
              Alternative text
            </label>

            <textarea
              id={altId}
              rows={3}
              maxLength={MAX_ALT_LENGTH}
              value={draftAlt}
              disabled={locked}
              onChange={(event) => {
                setDraftAlt(event.target.value)
              }}
            />

            <small>
              {draftAlt.length}/{MAX_ALT_LENGTH}
            </small>

            {error && (
              <p
                className="media-inline-error"
                role="alert"
              >
                {error}
              </p>
            )}

            <div className="media-card-actions">

              <button
                type="submit"
                className="media-card-button media-card-primary"
                disabled={locked}
              >
                Save
              </button>

              <button
                type="button"
                className="media-card-button"
                disabled={disabled}
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>

            </div>

          </form>
        )}

      </div>

    </article>
  )
}

export default function ProjectMediaGallery({
  media,
  disabled = false,
  readOnly = false,
  onAction,
}) {
  const gallery = media.gallery

  const locked = disabled || readOnly

  const maxGalleryImages =
    media.limits?.maxGalleryImages ?? 20

  const dragRef = useRef(null)

  const dialogRef = useRef(null)

  const lightboxTitleId = useId()

  const [draggedIndex, setDraggedIndex] = useState(null)

  const [overIndex, setOverIndex] = useState(null)

  const [preview, setPreview] = useState(null)

  function moveImage(fromIndex, toIndex) {
    if (locked) return

    const order = createGalleryOrder(
      gallery.length,
      fromIndex,
      toIndex
    )

    if (!order) return

    void onAction({
      type: 'gallery-order',
      order,
    })
  }

  function handleDragStart(event, index) {
    if (locked || gallery.length < 2) {
      event.preventDefault()
      return
    }

    dragRef.current = index

    setDraggedIndex(index)

    event.dataTransfer.effectAllowed = 'move'

    event.dataTransfer.setData(
      'text/plain',
      String(index)
    )
  }

  function handleDragOver(event, index) {
    if (locked || dragRef.current === null) {
      return
    }

    event.preventDefault()

    event.dataTransfer.dropEffect = 'move'

    setOverIndex(index)
  }

  function resetDrag() {
    dragRef.current = null

    setDraggedIndex(null)

    setOverIndex(null)
  }

  function handleDrop(event, targetIndex) {
    event.preventDefault()

    const fromIndex = dragRef.current

    resetDrag()

    if (
      locked ||
      fromIndex === null
    ) {
      return
    }

    moveImage(fromIndex, targetIndex)
  }

  function openPreview(image, label) {
    const url = getSafeMediaUrl(image.url)

    if (!url) return

    setPreview({
      url,

      label,

      alt: image.alt || label,
    })

    if (
      dialogRef.current &&
      !dialogRef.current.open
    ) {
      dialogRef.current.showModal()
    }
  }

  return (
    <div className="media-library">

      {/* Cover image */}

      <section className="cms-panel">

        <div className="cms-panel-heading">

          <div>

            <h2>Cover image</h2>

            <p>
              The primary image associated with this project.
            </p>

          </div>

          <Image
            size={22}
            aria-hidden="true"
          />

        </div>

        {media.coverImage ? (
          <div className="media-cover-wrapper">

            <MediaImageCard
              key={media.coverImage.url}
              image={media.coverImage}
              label="Project cover"
              isCover
              readOnly={readOnly}
              disabled={disabled}
              onAction={onAction}
              onPreview={openPreview}
            />

          </div>
        ) : (
          <div className="media-empty">

            <Image
              size={34}
              aria-hidden="true"
            />

            <h3>No cover image</h3>

            <p>
              Upload an image or select one from your gallery.
            </p>

          </div>
        )}

      </section>

      {/* Gallery */}

      <section
        className="cms-panel"
        aria-busy={disabled && !readOnly}
      >

        <div className="cms-panel-heading">

          <div>

            <h2>Project gallery</h2>

            <p>
              Manage screenshots and project showcase images.
            </p>

          </div>

          <span className="media-count">
            {gallery.length}/{maxGalleryImages}
          </span>

        </div>

        {!readOnly && gallery.length > 1 && (
          <p className="media-reorder-hint">

            <GripVertical
              size={17}
              aria-hidden="true"
            />

            Drag the image handles to reorder, or use the
            Up and Down buttons.

          </p>
        )}

        {gallery.length > 0 ? (
          <div className="media-image-grid">

            {gallery.map((image, index) => (
              <div
                key={`${image.publicId || image.url}-${index}`}

                className={[
                  'media-gallery-item',
                  draggedIndex === index ? 'is-dragged' : '',
                  overIndex === index &&
                  draggedIndex !== index
                    ? 'is-drop-target'
                    : '',
                ].join(' ')}

                onDragOver={(event) =>
                  handleDragOver(event, index)
                }

                onDrop={(event) =>
                  handleDrop(event, index)
                }
              >

                {!readOnly && gallery.length > 1 && (
                  <div
                    className="media-drag-handle"
                    draggable={!locked}
                    onDragStart={(event) =>
                      handleDragStart(event, index)
                    }
                    onDragEnd={resetDrag}
                    aria-hidden="true"
                  >

                    <GripVertical size={19} />

                    <span>Drag to reorder</span>

                  </div>
                )}

                <MediaImageCard
                  image={image}
                  label={`Gallery image ${index + 1}`}
                  index={index}
                  galleryCount={gallery.length}
                  readOnly={readOnly}
                  disabled={disabled}
                  onAction={onAction}
                  onPreview={openPreview}
                  onMove={moveImage}
                />

              </div>
            ))}

          </div>
        ) : (
          <div className="media-empty">

            <Images
              size={38}
              aria-hidden="true"
            />

            <h3>No gallery images</h3>

            <p>
              Upload screenshots to showcase your work.
            </p>

          </div>
        )}

      </section>

      {/* Accessible native image lightbox */}

      <dialog
        ref={dialogRef}
        className="media-lightbox"
        aria-labelledby={lightboxTitleId}
        onClose={() => setPreview(null)}
      >

        <div className="media-lightbox-header">

          <h2 id={lightboxTitleId}>
            {preview?.label || 'Image preview'}
          </h2>

          <button
            type="button"
            className="media-card-button"
            aria-label="Close image preview"
            onClick={() => dialogRef.current?.close()}
          >
            <X
              size={23}
              aria-hidden="true"
            />
          </button>

        </div>

        {preview && (
          <>

            <div className="media-lightbox-content">

              <img
                src={preview.url}
                alt={preview.alt}
                referrerPolicy="no-referrer"
              />

            </div>

            <div className="media-lightbox-footer">

              <p>{preview.alt}</p>

              <a
                href={preview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="cms-link"
              >
                Open original

                <ExternalLink
                  size={15}
                  aria-hidden="true"
                />

              </a>

            </div>

          </>
        )}

      </dialog>

    </div>
  )
}