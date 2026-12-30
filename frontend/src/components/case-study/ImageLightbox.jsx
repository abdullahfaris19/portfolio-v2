
import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  resolveCaseStudyImage,
} from '../../utils/caseStudyAdapter'

import {
  X,
  ChevronLeft,
  ChevronRight,
  ImageOff,
} from 'lucide-react'

function ImageLightbox({
  images,
  activeIndex,
  onChange,
  onClose,
}) {
  const dialogRef = useRef(null)

  const image = images[activeIndex]

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    const previousFocus = document.activeElement

    const previousOverflow =
      document.body.style.overflow

    if (!dialog.open) {
      dialog.showModal()
    }

    document.body.style.overflow = 'hidden'

    return () => {
      if (dialog.open) {
        dialog.close()
      }

      document.body.style.overflow =
        previousOverflow

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({
          preventScroll: true,
        })
      }
    }
  }, [])

  const showPrevious = () => {
    onChange(
      (activeIndex - 1 + images.length) %
        images.length
    )
  }

  const showNext = () => {
    onChange(
      (activeIndex + 1) % images.length
    )
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      showPrevious()
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      showNext()
    }
  }

  if (!image) return null

  return (
    <dialog
      ref={dialogRef}
      className="case-lightbox"
      aria-labelledby="case-lightbox-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >

      <div className="case-lightbox-content">

        <div className="case-lightbox-header">

          <div>

            <h2 id="case-lightbox-title">
              {image.title}
            </h2>

            <p aria-live="polite">
              Image {activeIndex + 1} of {images.length}
            </p>

          </div>

          <button
            type="button"
            className="case-lightbox-button"
            aria-label="Close image viewer"
            onClick={onClose}
          >
            <X size={24} aria-hidden="true" />
          </button>

        </div>

        <div className="case-lightbox-image-area">

          <LightboxImage
            key={image.src}
            image={image}
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="case-lightbox-button case-lightbox-prev"
                aria-label="Previous image"
                onClick={showPrevious}
              >
                <ChevronLeft
                  size={26}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                className="case-lightbox-button case-lightbox-next"
                aria-label="Next image"
                onClick={showNext}
              >
                <ChevronRight
                  size={26}
                  aria-hidden="true"
                />
              </button>
            </>
          )}

        </div>

        <p className="case-lightbox-caption">
          {image.caption || image.alt}
        </p>

      </div>

    </dialog>
  )
}

function LightboxImage({ image }) {
  const [failed, setFailed] =
    useState(false)

  const src = resolveCaseStudyImage(
    image,
    import.meta.env.BASE_URL
  )

  return (
    <div className="case-lightbox-image-wrapper">

      {failed || !src ? (
        <div className="case-image-error">

          <ImageOff
            size={32}
            aria-hidden="true"
          />

          <p>
            Unable to load this screenshot.
          </p>

        </div>
      ) : (
        <img
          src={src}

          alt={image.alt || image.title}

          width={image.width}
          height={image.height}

          decoding="async"

          onError={() => setFailed(true)}
        />
      )}

    </div>
  )
}

export default ImageLightbox
