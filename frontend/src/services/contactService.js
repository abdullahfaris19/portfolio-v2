import {
  validateContactForm,
  normalizeContactValues,
} from '../utils/contactValidation'

export async function submitContactMessage(values) {
  const payload = normalizeContactValues(values)

  const errors = validateContactForm(payload)

  if (Object.keys(errors).length > 0) {
    const error = new Error(
      'Please correct the form errors.'
    )

    error.fieldErrors = errors

    throw error
  }

  // Simulate a network request during frontend development.
  await new Promise((resolve) => {
    setTimeout(resolve, 1200)
  })

  return {
    success: true,
    simulated: true,
    message:
      'Form validation successful. This is a preview submission. No message was sent.',
  }
}