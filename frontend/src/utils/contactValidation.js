import {
  contactLimits,
  inquiryTypes,
} from '../data/contact'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateContactField(name, value) {
  const cleanValue = String(value ?? '').trim()

  switch (name) {
    case 'name':
      if (!cleanValue) {
        return 'Please enter your full name.'
      }

      if (cleanValue.length < contactLimits.name.min) {
        return 'Name must contain at least 2 characters.'
      }

      if (cleanValue.length > contactLimits.name.max) {
        return 'Name cannot exceed 80 characters.'
      }

      break

    case 'email':
      if (!cleanValue) {
        return 'Please enter your email address.'
      }

      if (
        cleanValue.length > contactLimits.email.max ||
        !emailPattern.test(cleanValue)
      ) {
        return 'Please enter a valid email address.'
      }

      break

    case 'inquiryType':
      if (
        !inquiryTypes.some(
          (type) => type.value === cleanValue
        )
      ) {
        return 'Please select an inquiry type.'
      }

      break

    case 'subject':
      if (!cleanValue) {
        return 'Please enter a subject.'
      }

      if (cleanValue.length < contactLimits.subject.min) {
        return 'Subject must contain at least 5 characters.'
      }

      if (cleanValue.length > contactLimits.subject.max) {
        return 'Subject cannot exceed 150 characters.'
      }

      break

    case 'message':
      if (!cleanValue) {
        return 'Please enter your message.'
      }

      if (cleanValue.length < contactLimits.message.min) {
        return 'Message must contain at least 20 characters.'
      }

      if (cleanValue.length > contactLimits.message.max) {
        return 'Message cannot exceed 2000 characters.'
      }

      break

    default:
      break
  }

  return ''
}

export function validateContactForm(values) {
  const errors = {}

  const fields = [
    'name',
    'email',
    'inquiryType',
    'subject',
    'message',
  ]

  fields.forEach((field) => {
    const error = validateContactField(
      field,
      values[field]
    )

    if (error) {
      errors[field] = error
    }
  })

  return errors
}

export function normalizeContactValues(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    inquiryType: values.inquiryType.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  }
}