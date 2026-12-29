import {
  useEffect,
  useRef,
} from 'react'

import {
  AlertTriangle,
  Archive,
  Send,
  Trash2,
  FileText,
} from 'lucide-react'

const configurations = {
  publish: {
    title: 'Publish project?',
    message:
      'This project will become available through your public portfolio API.',
    button: 'Publish project',
    icon: Send,
  },

  draft: {
    title: 'Return project to draft?',
    message:
      'This project will no longer be available through the public API. Its information will be preserved.',
    button: 'Return to draft',
    icon: FileText,
  },

  archive: {
    title: 'Archive project?',
    message:
      'The project will be hidden from your public API. You can restore it to draft later.',
    button: 'Archive project',
    icon: Archive,
  },

  delete: {
    title: 'Permanently delete project?',
    message:
      'This permanently removes the project record from MongoDB. This action cannot be undone.',
    button: 'Delete permanently',
    icon: Trash2,
  },
}

export default function ProjectConfirmDialog({
  project,
  action,
  busy,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null)

  const configuration = configurations[action]

  const Icon = configuration.icon || AlertTriangle

  useEffect(() => {
    const dialog = dialogRef.current

    dialog.showModal()

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="project-confirm"
      aria-labelledby="project-confirm-title"
      aria-describedby="project-confirm-description"
      onCancel={event => {
        event.preventDefault()

        if (!busy) {
          onCancel()
        }
      }}
    >
      <div
        className="project-confirm-icon"
        data-danger={action === 'delete'}
      >
        <Icon size={26} aria-hidden="true" />
      </div>

      <h2 id="project-confirm-title">
        {configuration.title}
      </h2>

      <p>
        <strong>{project.title}</strong>
      </p>

      <p id="project-confirm-description">
        {configuration.message}
      </p>

      <div className="project-form-actions">
        <button
          type="button"
          className="cms-button"
          onClick={onCancel}
          disabled={busy}
          autoFocus
        >
          Cancel
        </button>

        <button
          type="button"
          className={
            action === 'delete'
              ? 'project-button project-button-danger'
              : 'project-button project-button-primary'
          }
          disabled={busy}
          onClick={onConfirm}
        >
          {busy
            ? 'Processing...'
            : configuration.button}
        </button>
      </div>
    </dialog>
  )
}