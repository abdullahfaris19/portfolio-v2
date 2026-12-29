import {
  useId,
  useState,
} from 'react'

import {
  BriefcaseBusiness,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
} from 'lucide-react'

import experienceOptions from '../../../config/experienceOptions.json'

import {
  formatSkillLabel,
} from '../../../utils/skillForm'

import {
  createExperienceForm,
  buildExperiencePayload,
  getExperienceFieldLabel,
} from '../../../utils/experienceForm'

function ExperienceField({
  field,
  value,
  error,
  disabled,
  values,
  formId,
  onChange,
}) {
  const id = `${formId}-${field.name}`

  const errorId = `${id}-error`

  const label =
    getExperienceFieldLabel(field.name)

  const currentToggle =
    field.name === 'isCurrent'

  const endDateDisabled =
    field.name === 'endDate' &&
    values.isCurrent

  const locked =
    disabled || endDateDisabled

  const sharedProps = {
    id,

    name: field.name,

    disabled: locked,

    'aria-invalid': Boolean(error),

    'aria-describedby':
      error ? errorId : undefined,
  }

  if (field.kind === 'boolean') {
    return (
      <div
        className={[
          'skills-field',

          'skills-field-checkbox',

          currentToggle
            ? 'experience-current-toggle'
            : '',
        ].join(' ')}
      >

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

        {currentToggle && (
          <small>
            Current experiences have no end date.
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

  const wide =
    field.kind === 'string-array' ||
    field.name === 'description' ||
    field.maxLength >= 500

  return (
    <div
      className={[
        'skills-field',

        wide ? 'skills-field-wide' : '',
      ].join(' ')}
    >

      <label htmlFor={id}>

        {label}

        {(field.required ||
          (
            field.name === 'endDate' &&
            !values.isCurrent
          )) && (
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

      ) : field.kind === 'date' ? (
        <input
          {...sharedProps}
          type="date"
          value={value}
          min={
            field.name === 'endDate'
              ? values.startDate || undefined
              : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
        />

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

      ) : wide ? (
        <textarea
          {...sharedProps}
          rows={4}
          value={value}
          maxLength={
            field.kind === 'text'
              ? field.maxLength
              : undefined
          }
          placeholder={
            field.name === 'relatedProjects'
              ? 'Enter one project ID per line'
              : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
        />

      ) : (
        <input
          {...sharedProps}
          type={
  field.kind === 'media-url' ||
  /url$/i.test(field.name) ||
  field.name === 'companyWebsite'
    ? 'url'
    : 'text'
}
          value={value}
          maxLength={field.maxLength}
          placeholder={
            field.name === 'company'
              ? 'Company name'
              : field.name === 'role'
                ? 'Full-Stack Developer Intern'
                : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
        />
      )}

      {field.name === 'endDate' && values.isCurrent && (
        <small>Present — current employment</small>
      )}

      {field.kind === 'string-array' && (
        <small>

          {field.name === 'relatedProjects'
            ? 'Optional. Enter one existing MongoDB project ID per line.'
            : 'Enter one item per line.'}

        </small>
      )}

      {field.name === 'displayOrder' && (
        <small>Used to organize display order.</small>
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

export default function ExperienceForm({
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
    ? experienceOptions.updateFields
    : experienceOptions.createFields

  const [values, setValues] = useState(() =>
    createExperienceForm(fields, record)
  )

  const [errors, setErrors] =
    useState({})

  function updateField(name, value) {
    setValues((previous) => {
      const next = {
        ...previous,
        [name]: value,
      }

      if (
        name === 'isCurrent' &&
        value === true
      ) {
        next.endDate = ''
      }

      return next
    })

    setErrors((previous) => ({
      ...previous,

      [name]: '',

      ...(name === 'startDate' ||
      name === 'isCurrent'
        ? { endDate: '' }
        : {}),

      form: '',
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (busy || disabled) return

    const result = buildExperiencePayload(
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

  const dateFields = fields.filter(
    (field) =>
      ['startDate', 'endDate', 'isCurrent']
        .includes(field.name)
  )

  const otherFields = fields.filter(
    (field) =>
      !['startDate', 'endDate', 'isCurrent']
        .includes(field.name)
  )

  function renderField(field) {
    return (
      <ExperienceField
        key={field.name}
        field={field}
        value={values[field.name]}
        error={errors[field.name]}
        values={values}
        formId={formId}
        disabled={disabled || busy}
        onChange={(value) =>
          updateField(field.name, value)
        }
      />
    )
  }

  return (
    <section className="cms-panel skills-editor experience-editor">

      <div className="cms-panel-heading">

        <div>

          <h2>

            <BriefcaseBusiness
              size={22}
              aria-hidden="true"
            />

            {editing
              ? 'Edit experience'
              : 'Add experience'}

          </h2>

          <p>
            {editing
              ? 'Update your professional experience.'
              : 'Create a new unpublished experience record.'}
          </p>

        </div>

        <button
          type="button"
          className="cms-button"
          aria-label="Close experience editor"
          disabled={busy}
          onClick={onCancel}
        >

          <X size={19} aria-hidden="true" />

        </button>

      </div>

      <form
        className="skills-form"
        noValidate
        onSubmit={handleSubmit}
        aria-busy={busy}
      >

        <div className="skills-form-grid">

          {otherFields.map(renderField)}

        </div>

        <fieldset className="experience-date-panel">

          <legend>

            <CalendarDays
              size={18}
              aria-hidden="true"
            />

            Employment period

          </legend>

          <div className="skills-form-grid">

            {dateFields.map(renderField)}

          </div>

        </fieldset>

        {Object.values(errors).some(Boolean) && (
          <div
            className="skills-alert skills-alert-error"
            role="alert"
          >

            <AlertCircle
              size={18}
              aria-hidden="true"
            />

            {errors.form ||
              'Please correct the highlighted fields.'}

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
                : 'Create experience'}

          </button>

        </div>

      </form>

    </section>
  )
}