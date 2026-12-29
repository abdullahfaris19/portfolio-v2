import { useId, useState } from 'react'

import {
  GraduationCap,
  Save,
  X,
} from 'lucide-react'

import configuration from '../../../config/educationOptions.json'

import {
  createEducationForm,
  buildEducationPayload,
  getEducationFieldLabel,
  formatEducationLabel,
} from '../../../utils/educationForm'

function EducationField({
  field,
  value,
  error,
  onChange,
}) {
  const id = useId()

  const sharedProps = {
    id,
    name: field.name,
    value: value ?? '',

    onChange: (event) =>
      onChange(field.name, event.target.value),

    'aria-invalid': Boolean(error),

    'aria-describedby': error
      ? `${id}-error`
      : undefined,
  }

  const isLongText =
    field.kind === 'array'
    || /description|summary|notes/i.test(
      field.name
    )
    || (field.maxLength || 0) >= 500

  return (
    <div
      className={
        `education-field ${
          isLongText
            ? 'education-field-wide'
            : ''
        }`
      }
    >
      <label htmlFor={id}>
        {getEducationFieldLabel(field.name)}

        {field.required && (
          <span
            className="education-required"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      {field.kind === 'enum' ? (
        <select
          {...sharedProps}
          required={field.required}
        >
          <option value="">
            Select an option
          </option>

          {field.options.map((option) => (
            <option
              key={String(option)}
              value={String(option)}
            >
              {formatEducationLabel(option)}
            </option>
          ))}
        </select>

      ) : field.kind === 'boolean' ? (
        <select
          {...sharedProps}
          required={field.required}
        >
          <option value="">
            Not specified
          </option>

          <option value="true">
            Yes
          </option>

          <option value="false">
            No
          </option>
        </select>

      ) : field.kind === 'number' ? (
        <input
          {...sharedProps}
          type="number"
          inputMode={
            field.integer
              ? 'numeric'
              : 'decimal'
          }
          min={field.minimum}
          max={field.maximum}
          step={field.integer ? 1 : 'any'}
          required={field.required}
          placeholder={
            ['startYear', 'endYear'].includes(
              field.name
            )
              ? 'YYYY'
              : 'Enter value'
          }
        />

      ) : isLongText ? (
        <textarea
          {...sharedProps}
          rows={4}
          required={field.required}
          maxLength={field.maxLength}
          placeholder={
            field.kind === 'array'
              ? 'Enter one item per line'
              : 'Enter details...'
          }
        />

      ) : (
        <input
          {...sharedProps}
          type={
            field.isUrl
            || field.kind === 'media-url'
              ? 'url'
              : 'text'
          }
          required={field.required}
          maxLength={
            field.kind === 'media-url'
              ? 2048
              : field.maxLength
          }
          placeholder={
            field.isUrl
            || field.kind === 'media-url'
              ? 'https://example.com'
              : getEducationFieldLabel(
                  field.name
                )
          }
        />
      )}

      {field.name === 'endYear' && (
        <small className="education-muted">
          For ongoing studies, enter your expected
          graduation year if available.
        </small>
      )}

      {error && (
        <small
          id={`${id}-error`}
          className="education-error"
        >
          {error}
        </small>
      )}
    </div>
  )
}

export default function EducationForm({
  record = null,
  busy = false,
  onSave,
  onCancel,
}) {
  const editing = record !== null

  const fields = editing
    ? configuration.updateFields
    : configuration.createFields

  const [values, setValues] = useState(
    () => createEducationForm(fields, record)
  )

  const [errors, setErrors] = useState({})

  function handleChange(name, value) {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }))

    setErrors((previous) => {
      const next = { ...previous }

      delete next[name]
      delete next.form

      if (name === 'startYear') {
        delete next.endYear
      }

      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (busy) return

    const result = buildEducationPayload(
      fields,
      values,
      record
    )

    setErrors(result.errors)

    if (Object.keys(result.errors).length > 0) {
      return
    }

    void onSave(result.payload)
  }

  return (
    <section
      className="education-editor cms-panel"
      aria-labelledby="education-editor-heading"
    >
      <div className="education-editor-heading">

        <div className="education-editor-title">

          <GraduationCap size={26} />

          <div>
            <h2 id="education-editor-heading">
              {editing
                ? 'Edit qualification'
                : 'Add education'}
            </h2>

            <p className="education-muted">
              {editing
                ? 'Update your education details.'
                : 'New qualifications are saved as drafts.'}
            </p>
          </div>

        </div>

        <button
          type="button"
          className="cms-button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close education form"
        >
          <X size={18} />
        </button>

      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
      >
        <fieldset
          disabled={busy}
          className="education-fieldset"
        >
          <div className="education-form-grid">

            {fields.map((field) => (
              <EducationField
                key={field.name}
                field={field}
                value={values[field.name]}
                error={errors[field.name]}
                onChange={handleChange}
              />
            ))}

          </div>

          {Object.keys(errors).length > 0 && (
            <div
              className="education-alert education-alert-error"
              role="alert"
            >
              {errors.form
                || 'Please correct the highlighted fields.'}
            </div>
          )}

          <div className="education-form-actions">

            <button
              type="button"
              className="cms-button"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="education-primary"
            >
              <Save size={17} />

              {busy
                ? 'Saving...'
                : editing
                  ? 'Save changes'
                  : 'Create draft'}
            </button>

          </div>
        </fieldset>
      </form>
    </section>
  )
}