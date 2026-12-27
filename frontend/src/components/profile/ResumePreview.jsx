
import {
  useEffect,
  useId,
  useRef,
} from 'react'

import {
  FileText,
  X,
  Download,
  ExternalLink,
} from 'lucide-react'

import gsap from 'gsap'

function ResumePreview({
  url,
  filename,
  name,
  onClose,
}) {
  const dialogRef = useRef(null)
  const contentRef = useRef(null)
  const closeRef = useRef(null)

  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    const content = contentRef.current

    if (!dialog || !content) return

    const previousFocus =
      document.activeElement

    const previousOverflow =
      document.body.style.overflow

    dialog.showModal()

    document.body.style.overflow = 'hidden'

    closeRef.current?.focus()

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const animation = reducedMotion
      ? null
      : gsap.fromTo(
          content,
          {
            opacity: 0,
            y: 18,
            scale: 0.98,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.35,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        )

    return () => {
      animation?.kill()

      if (dialog.open) {
        dialog.close()
      }

      document.body.style.overflow =
        previousOverflow

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus({
          preventScroll: true,
        })
      }
    }

  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="resume-preview-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >

      <div
        ref={contentRef}
        className="resume-preview-content"
      >

        <header className="resume-preview-header">

          <div className="resume-preview-title">

            <FileText
              size={26}
              aria-hidden="true"
            />

            <div>

              <h3 id={titleId}>
                {name} — CV
              </h3>

              <p>Resume preview</p>

            </div>

          </div>

          <button
            ref={closeRef}
            type="button"
            className="resume-preview-close"
            aria-label="Close resume preview"
            onClick={onClose}
          >
            <X size={23} />
          </button>

        </header>

        <div className="resume-preview-toolbar">

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="resume-button resume-button-secondary"
          >
            <ExternalLink
              size={16}
              aria-hidden="true"
            />

            Open PDF
          </a>

          <a
            href={url}
            download={filename}
            className="resume-button resume-button-primary"
          >
            <Download
              size={17}
              aria-hidden="true"
            />

            Download
          </a>

        </div>

        <div className="resume-preview-viewer">

          <iframe
            src={url}
            title={`${name} curriculum vitae`}
            className="resume-pdf-frame"
          />

        </div>

        <footer className="resume-preview-footer">

          <p>
            If your browser does not display PDFs
            here, use Open PDF or Download.
          </p>

        </footer>

      </div>

    </dialog>
  )
}

export default ResumePreview
