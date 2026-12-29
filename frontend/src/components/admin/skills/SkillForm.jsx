import {
  useId,
  useState,
} from 'react'

import {
  Plus,
  Pencil,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import skillOptions from '../../../config/skillOptions.json'

import {
  createSkillForm,
  buildSkillPayload,
  getSkillFieldLabel,
  formatSkillLabel,
  getSkillColor,
} from '../../../utils/skillForm'

function SkillField({
  field,
  value,
  error,
  disabled,
  onChange,
  formId,
}) {
  const id = `${formId}-${field.name}`

  const errorId = `${id}-error`

  const label = getSkillFieldLabel(field.name)

  const sharedProps = {
    id,

    name: field.name,

    disabled,

    'aria-invalid': Boolean(error),

    'aria-describedby':
      error ? errorId : undefined,
  }

  if (field.kind === 'boolean') {
    return (
      <div className="skills-field skills-field-checkbox">

        <label htmlFor={id}>

          <input
            {...sharedProps}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) =>
              onChange(event.target.checked)
            }
          />

          <span>{label}</span>

        </label>

        {error && (
          <small
            id={errorId}
            className="skills-field-error"
          >
            {error}
          </small>
        )}

      </div>
    )
  }

  return (
    <div
      className={[
        'skills-field',

        field.kind === 'string-array' ||
        field.name === 'description'
          ? 'skills-field-wide'
          : '',
      ].join(' ')}
    >

      <label htmlFor={id}>

        {label}

        {field.required && (
          <span className="skills-required">
            {' '}*
          </span>
        )}

      </label>

      {field.kind === 'select' ? (
        <select
          {...sharedProps}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
        >

          <option value="">
            Select {label.toLowerCase()}
          </option>

          {value &&
            !field.options.includes(value) && (
              <option value={value}>
                {formatSkillLabel(value)}
              </option>
            )}

          {field.options.map((option) => (
            <option
              key={option}
              value={option}
            >
              {formatSkillLabel(option)}
            </option>
          ))}

        </select>

      ) : field.kind === 'number' ? (
        <input
          {...sharedProps}
          type="number"
          min={field.minimum}
          max={field.maximum}
          step={field.integer ? 1 : 'any'}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
        />

      ) : (
        field.kind === 'string-array' ||
        field.name === 'description' ||
        field.maxLength >= 500
      ) ? (
        <textarea
          {...sharedProps}
          rows={4}
          value={value}
          maxLength={
            field.kind === 'text'
              ? field.maxLength
              : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
        />

      ) : (
        <div
          className={
            field.name === 'color'
              ? 'skills-color-input'
              : undefined
          }
        >

          {field.name === 'color' && (
            <span
              className="skills-color-swatch"
              style={{
                backgroundColor:
                  getSkillColor(value),
              }}
              aria-hidden="true"
            />
          )}

          <input
            {...sharedProps}
            type={
              /url$/i.test(field.name)
                ? 'url'
                : 'text'
            }
            value={value}
            maxLength={field.maxLength}
            placeholder={
              field.name === 'color'
                ? '#61DAFB'
                : field.name === 'name'
                  ? 'React'
                  : undefined
            }
            onChange={(event) =>
              onChange(event.target.value)
            }
          />

        </div>
      )}

      {field.name === 'slug' && (
        <small>
          Leave blank for automatic generation if supported.
        </small>
      )}

      {field.name === 'displayOrder' && (
        <small>
          Lower numbers appear first.
        </small>
      )}

      {field.kind === 'string-array' && (
        <small>
          Enter one item per line.
        </small>
      )}

      {error && (
        <small
          id={errorId}
          className="skills-field-error"
        >
          {error}
        </small>
      )}

    </div>
  )
}

export default function SkillForm({
  mode = 'create',
  record = null,
  disabled = false,
  busy = false,
  onSave,
  onCancel,
}) {
  const formId = useId()

  const editing = mode === 'edit'

  const fields = editing
    ? skillOptions.updateFields
    : skillOptions.createFields

  const [values, setValues] = useState(() =>
    createSkillForm(fields, record)
  )

  const [errors, setErrors] = useState({})

  function updateField(name, value) {
    setValues((previous) => ({
      ...previous,

      [name]: value,
    }))

    setErrors((previous) => ({
      ...previous,

      [name]: '',

      form: '',
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (busy || disabled) {
      return
    }

    const result = buildSkillPayload(
      fields,

      values,

      editing ? record : null
    )

    setErrors(result.errors)

    if (Object.keys(result.errors).length) {
      return
    }

    void onSave(result.payload)
  }

  return (
    <section className="cms-panel skills-editor">

      <div className="cms-panel-heading">

        <div>

          <h2>

            {editing ? (
              <Pencil
                size={21}
                aria-hidden="true"
              />
            ) : (
              <Plus
                size={21}
                aria-hidden="true"
              />
            )}

            {editing ? 'Edit skill' : 'Add new skill'}

          </h2>

          <p>
            {editing
              ? 'Update the selected technical skill.'
              : 'Create a skill as an unpublished draft.'}
          </p>

        </div>

        <button
          type="button"
          className="cms-button"
          aria-label="Close skill editor"
          disabled={busy}
          onClick={onCancel}
        >

          <X
            size={19}
            aria-hidden="true"
          />

        </button>

      </div>

      <form
        className="skills-form"
        noValidate
        onSubmit={handleSubmit}
        aria-busy={busy}
      >

        {editing && record?.slug && (
          <div className="skills-slug-notice">

            <span>Current slug</span>

            <strong>{record.slug}</strong>

            <small>
              The existing slug is preserved.
            </small>

          </div>
        )}

        <div className="skills-form-grid">

          {fields.map((field) => (
            <SkillField
              key={field.name}
              field={field}
              formId={formId}
              value={values[field.name]}
              error={errors[field.name]}
              disabled={disabled || busy}
              onChange={(value) =>
                updateField(field.name, value)
              }
            />
          ))}

        </div>

        {errors.form && (
          <div
            className="skills-alert skills-alert-error"
            role="alert"
          >

            <AlertCircle
              size={18}
              aria-hidden="true"
            />

            {errors.form}

          </div>
        )}

        <div className="skills-form-actions">

          <button
            type="button"
            className="cms-button"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="skills-primary-button"
            disabled={disabled || busy}
          >

            {busy ? (
              <LoaderCircle
                className="skills-spinner"
                size={18}
                aria-hidden="true"
              />
            ) : (
              <Save
                size={18}
                aria-hidden="true"
              />
            )}

            {busy
              ? 'Saving...'
              : editing
                ? 'Save changes'
                : 'Create skill'}

          </button>

        </div>

      </form>

    </section>
  )
}