import { useId } from 'react'
import { AlertCircle } from 'lucide-react'

export default function ContactField({
  label,
  name,
  type = 'text',
  value,
  error,
  placeholder,
  options = [],
  required = false,
  maxLength,
  autoComplete,
  disabled = false,
  onChange,
  onBlur,
}) {
  const id = useId()

  const errorId = `${id}-error`
  const counterId = `${id}-counter`

  const showCounter = type === 'textarea' && maxLength

  const describedBy = [
    error ? errorId : null,
    showCounter ? counterId : null,
  ]
    .filter(Boolean)
    .join(' ')

  const sharedProps = {
    id,
    name,
    value,
    required,
    disabled,
    onChange,
    onBlur,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy || undefined,
    className: `contact-input ${
      error ? 'contact-input-invalid' : ''
    }`,
  }

  return (
    <div className="contact-field">
      <label
        htmlFor={id}
        className="contact-label"
      >
        {label}

        {required && (
          <span
            className="contact-required"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      {type === 'textarea' ? (
        <textarea
          {...sharedProps}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={6}
        />
      ) : type === 'select' ? (
        <select {...sharedProps}>
          <option value="">
            {placeholder}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...sharedProps}
          type={type}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
        />
      )}

      {showCounter && (
        <div
          id={counterId}
          className={`contact-counter ${
            value.length >= maxLength
              ? 'contact-counter-limit'
              : ''
          }`}
        >
          {value.length} / {maxLength}
        </div>
      )}

      {error && (
        <div
          id={errorId}
          className="contact-field-error"
        >
          <AlertCircle
            size={14}
            aria-hidden="true"
          />

          <span>{error}</span>
        </div>
      )}
    </div>
  )
}