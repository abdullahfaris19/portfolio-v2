import { useRef, useState } from 'react'

import {
  initialContactValues,
} from '../data/contact'

import {
  validateContactField,
  validateContactForm,
} from '../utils/contactValidation'

import {
  submitContactMessage,
} from '../services/contactService'

export default function useContactForm() {
  const [values, setValues] = useState({
    ...initialContactValues,
  })

  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const submittingRef = useRef(false)

  function handleChange(event) {
    const { name, value } = event.target

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFeedback(null)

    if (touched[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: validateContactField(name, value),
      }))
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: validateContactField(name, value),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (submittingRef.current) {
      return
    }

    setFeedback(null)

    const formErrors = validateContactForm(values)

    setErrors(formErrors)

    setTouched({
      name: true,
      email: true,
      inquiryType: true,
      subject: true,
      message: true,
    })

    if (Object.keys(formErrors).length > 0) {
      setFeedback({
        type: 'error',
        message: 'Please correct the highlighted fields.',
      })

      const firstInvalidField = Object.keys(formErrors)[0]

      event.currentTarget.elements
        .namedItem(firstInvalidField)
        ?.focus()

      return
    }

    submittingRef.current = true
    setIsSubmitting(true)

    try {
      const response = await submitContactMessage(values)

      setFeedback({
        type: 'success',
        message: response.message,
        simulated: response.simulated,
      })

      setValues({
        ...initialContactValues,
      })

      setErrors({})
      setTouched({})
    } catch (error) {
      if (error.fieldErrors) {
        setErrors(error.fieldErrors)
      }

      setFeedback({
        type: 'error',
        message:
          error.message ||
          'Something went wrong. Please try again.',
      })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function resetForm() {
    if (submittingRef.current) {
      return
    }

    setValues({
      ...initialContactValues,
    })

    setErrors({})
    setTouched({})
    setFeedback(null)
  }

  return {
    values,
    errors,
    touched,
    isSubmitting,
    feedback,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  }
}