import {
  useRef,
  useState,
} from 'react'

import {
  useNavigate,
} from 'react-router-dom'

import {
  Save,
  FileText,
  Link2,
  CalendarDays,
  BookOpen,
  Image,
  Star,
} from 'lucide-react'

import useAuth from '../../../hooks/useAuth'

import projectOptions from '../../../config/projectOptions.json'

import {
  makeProjectForm,
  validateProjectForm,
  buildProjectPayload,
} from '../../../utils/projectForm'

import {
  createAdminProject,
  updateAdminProject,
  getProjectError,
} from '../../../services/projectAdminService'

function formatLabel(value) {
  return value
    .replace(/-/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
}

function Field({
  name,
  label,
  values,
  errors,
  onChange,
  type = 'text',
  options,
  rows,
  maxLength,
  required = false,
  readOnly = false,
  help,
  placeholder,
}) {
  const id = `project-${name}`

  const error = errors[name]

  const attributes = {
    id,
    name,
    value: values[name],
    onChange,
    required,
    readOnly,
    maxLength,
    placeholder,
    'aria-invalid': Boolean(error),
    'aria-describedby':
      error || help
        ? `${id}-help`
        : undefined,
  }

  return (
    <div className="project-field">

      <label htmlFor={id}>
        {label}
        {required && (
          <span className="project-required"> *</span>
        )}
      </label>

      {options ? (
        <select {...attributes}>
          {options.map(option => (
            <option key={option} value={option}>
              {formatLabel(option)}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea
          {...attributes}
          rows={rows}
        />
      ) : (
        <input
          {...attributes}
          type={type}
          min={type === 'number' ? 0 : undefined}
          max={type === 'number' ? 100000 : undefined}
          step={type === 'number' ? 1 : undefined}
        />
      )}

      {(error || help) && (
        <small
          id={`${id}-help`}
          className={
            error
              ? 'project-text-danger'
              : 'project-muted'
          }
        >
          {error || help}
        </small>
      )}

    </div>
  )
}

export default function ProjectForm({ project }) {
  const isEdit = Boolean(project)

  const navigate = useNavigate()

  const {
    csrfToken,
    refreshSession,
  } = useAuth()

  const [initial] = useState(() =>
    makeProjectForm(project, projectOptions)
  )

  const [values, setValues] = useState(initial)

  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const saveLock = useRef(false)

  const dirty =
    JSON.stringify(values) !== JSON.stringify(initial)

  function handleChange(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target

    setValues(previous => ({
      ...previous,
      [name]: type === 'checkbox'
        ? checked
        : value,
    }))

    setErrors(previous => ({
      ...previous,
      [name]: '',
    }))

    setNotice('')
  }

  function cancel() {
    if (
      dirty &&
      !window.confirm('Discard your unsaved changes?')
    ) {
      return
    }

    navigate('/admin/projects')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saveLock.current || !csrfToken) return

    setServerError('')
    setNotice('')

    const validation = validateProjectForm(
      values,
      projectOptions,
      isEdit
    )

    setErrors(validation)

    if (Object.keys(validation).length > 0) {
      return
    }

    const payload = buildProjectPayload(
      values,
      isEdit ? initial : null
    )

    if (isEdit && project.publicationStatus === 'published') {
      if (
        !values.description.trim() ||
        !values.technologies.trim()
      ) {
        setServerError(
          'Published projects must retain a detailed description and at least one technology.'
        )

        return
      }
    }

    if (isEdit && Object.keys(payload).length === 0) {
      setNotice('No changes to save.')
      return
    }

    saveLock.current = true
    setSaving(true)

    try {
      if (isEdit) {
        await updateAdminProject(
          project._id || project.id,
          payload,
          csrfToken
        )
      } else {
        await createAdminProject(
          payload,
          csrfToken
        )
      }

      navigate(
        '/admin/projects',
        {
          replace: true,
          state: {
            notice: isEdit
              ? 'Project updated successfully.'
              : 'New draft project created successfully.',
          },
        }
      )
    } catch (error) {
      setServerError(getProjectError(error))

      if (
        [401, 403].includes(error.response?.status)
      ) {
        void refreshSession()
      }
    } finally {
      saveLock.current = false
      setSaving(false)
    }
  }

  const fieldProps = {
    values,
    errors,
    onChange: handleChange,
  }

  const activeErrors = Object.entries(errors)
    .filter(([, message]) => Boolean(message))

  return (
    <form
      className="project-editor-form"
      onSubmit={handleSubmit}
      noValidate
    >

      {serverError && (
        <div
          className="project-alert project-alert-error"
          role="alert"
        >
          {serverError}
        </div>
      )}

      {notice && (
        <div
          className="project-alert project-alert-success"
          role="status"
        >
          {notice}
        </div>
      )}

      {activeErrors.length > 0 && (
        <div
          className="project-alert project-alert-error"
          role="alert"
        >
          <strong>Please correct the following fields:</strong>

          <ul>
            {activeErrors.map(([name, message]) => (
              <li key={name}>
                {name}: {message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!csrfToken && (
        <div className="project-alert project-alert-error">
          Your session requires verification.

          <button
            className="cms-button"
            type="button"
            onClick={() => void refreshSession()}
          >
            Verify session
          </button>
        </div>
      )}

      <fieldset
        className="project-editor-fields"
        disabled={saving}
      >

        {/* BASIC INFORMATION */}

        <section className="cms-panel project-editor-panel">

          <div className="project-section-heading">
            <FileText size={22} aria-hidden="true" />

            <div>
              <h2>Basic information</h2>
            </div>
          </div>

          <Field
            {...fieldProps}
            name="title"
            label="Project title"
            maxLength={150}
            required
            placeholder="Enter project title"
          />

          <Field
            {...fieldProps}
            name="slug"
            label="URL slug"
            maxLength={180}
            readOnly={isEdit}
            help={
              isEdit
                ? 'The original project slug cannot be changed.'
                : 'Leave empty to generate automatically from the title.'
            }
            placeholder="my-project"
          />

          <div className="project-form-grid">

            <Field
              {...fieldProps}
              name="category"
              label="Category"
              options={projectOptions.categories}
              required
            />

            <Field
              {...fieldProps}
              name="status"
              label="Development status"
              options={projectOptions.statuses}
              required
            />

          </div>

          <Field
            {...fieldProps}
            name="shortDescription"
            label="Short description"
            rows={3}
            maxLength={300}
            required
            help={`${values.shortDescription.length}/300 characters`}
          />

          <Field
            {...fieldProps}
            name="description"
            label="Detailed description"
            rows={7}
            maxLength={15000}
            help="A detailed description is required before publishing."
          />

          <Field
            {...fieldProps}
            name="technologies"
            label="Technologies"
            rows={5}
            placeholder={'React\nNode.js\nExpress\nMongoDB'}
            help="Enter one technology per line. Maximum 30. At least one is required for publishing."
          />

          <div className="project-form-grid">

            <Field
              {...fieldProps}
              name="displayOrder"
              label="Display order"
              type="number"
              required
              help="Lower numbers appear first when sorted by display order."
            />

            <label className="project-featured-control">

              <Star size={22} aria-hidden="true" />

              <span>
                <strong>Featured project</strong>

                <small>
                  Include in the featured projects API.
                </small>
              </span>

              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={handleChange}
              />

            </label>

          </div>

        </section>

        {/* PROJECT LINKS */}

        <section className="cms-panel project-editor-panel">

          <div className="project-section-heading">

            <Link2 size={22} aria-hidden="true" />

            <h2>Project links</h2>

          </div>

          <Field
            {...fieldProps}
            name="github"
            label="GitHub repository"
            type="url"
            maxLength={2048}
            placeholder="https://github.com/username/project"
          />

          <Field
            {...fieldProps}
            name="liveDemo"
            label="Live demo"
            type="url"
            maxLength={2048}
            placeholder="https://your-project.example.com"
          />

          <Field
            {...fieldProps}
            name="documentation"
            label="Documentation"
            type="url"
            maxLength={2048}
            placeholder="https://your-project.example.com/docs"
          />

        </section>

        {/* PROJECT DATES */}

        <section className="cms-panel project-editor-panel">

          <div className="project-section-heading">
            <CalendarDays size={22} aria-hidden="true" />
            <h2>Project timeline</h2>
          </div>

          <div className="project-form-grid">

            <Field
              {...fieldProps}
              name="startDate"
              label="Start date"
              type="date"
            />

            <Field
              {...fieldProps}
              name="endDate"
              label="End date"
              type="date"
              help="Leave empty if the project is still ongoing."
            />

          </div>

        </section>

        {/* CASE STUDY */}

        <details className="cms-panel project-editor-panel project-details">

          <summary className="project-section-heading">

            <BookOpen size={22} aria-hidden="true" />

            <h2>Project case study</h2>

            <span className="project-muted">Optional</span>

          </summary>

          <div className="project-details-content">

            <Field
              {...fieldProps}
              name="overview"
              label="Project overview"
              rows={5}
              maxLength={10000}
            />

            <Field
              {...fieldProps}
              name="problem"
              label="Problem statement"
              rows={5}
              maxLength={10000}
            />

            <Field
              {...fieldProps}
              name="solution"
              label="Solution"
              rows={5}
              maxLength={10000}
            />

            <Field
              {...fieldProps}
              name="architecture"
              label="System architecture"
              rows={6}
              maxLength={10000}
              help="Describe your frontend, backend, database and integrations."
            />

            <Field
              {...fieldProps}
              name="timeline"
              label="Development timeline"
              rows={4}
              maxLength={5000}
            />

            <Field
              {...fieldProps}
              name="features"
              label="Key features"
              rows={5}
              help="Enter one feature per line. Maximum 30."
            />

            <Field
              {...fieldProps}
              name="challenges"
              label="Challenges"
              rows={5}
              help="Enter one challenge per line. Maximum 30."
            />

            <Field
              {...fieldProps}
              name="learnings"
              label="What you learned"
              rows={5}
              help="Enter one learning outcome per line. Maximum 30."
            />

          </div>

        </details>

        {/* MEDIA INFORMATION */}

        <section className="cms-panel project-editor-panel">

          <div className="project-section-heading">
            <Image size={22} aria-hidden="true" />
            <h2>Project media</h2>
          </div>

          <div className="project-media-summary">

            <div>
              <strong>Cover image</strong>

              <p className="project-muted">
                {project?.coverImage?.url
                  ? 'Cover image saved'
                  : 'No cover image assigned'}
              </p>
            </div>

            <div>
              <strong>Screenshot gallery</strong>

              <p className="project-muted">
                {project?.gallery?.length || 0} images saved
              </p>
            </div>

          </div>

          <p className="project-muted">
            Image uploads and gallery management will be
            implemented in Lesson 27. Existing images are
            preserved when saving this form.
          </p>

        </section>

      </fieldset>

      <div className="project-save-bar">

        <span className="project-muted">
          {saving
            ? 'Saving to MongoDB...'
            : dirty
              ? 'Unsaved changes'
              : isEdit
                ? 'All changes saved'
                : 'New projects are saved as drafts'}
        </span>

        <div className="project-form-actions">

          <button
            type="button"
            className="cms-button"
            onClick={cancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="project-button project-button-primary"
            disabled={saving || !csrfToken}
          >
            <Save size={18} aria-hidden="true" />

            {saving
              ? 'Saving...'
              : isEdit
                ? 'Save changes'
                : 'Save draft'}
          </button>

        </div>

      </div>

    </form>
  )
}