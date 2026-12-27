import {
  Send,
  Loader2,
  RotateCcw,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react'

import ContactField from './ContactField'
import ContactFeedback from './ContactFeedback'

import useContactForm from '../../hooks/useContactForm'

import {
  inquiryTypes,
  contactLimits,
} from '../../data/contact'

export default function ContactForm() {
  const {
    values,
    errors,
    isSubmitting,
    feedback,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  } = useContactForm()

  const sharedFieldProps = {
    onChange: handleChange,
    onBlur: handleBlur,
    disabled: isSubmitting,
    required: true,
  }

  return (
    <div className="contact-form-panel contact-reveal">
      <div className="contact-panel-heading">
        <div className="contact-panel-icon">
          <MessageSquare
            size={24}
            aria-hidden="true"
          />
        </div>

        <div>
          <h3>Send me a message</h3>

          <p>
            Tell me about your project or opportunity.
          </p>
        </div>
      </div>

      <form
        className="contact-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        <div className="contact-form-row">
          <ContactField
            {...sharedFieldProps}
            label="Full name"
            name="name"
            value={values.name}
            error={errors.name}
            placeholder="Your full name"
            autoComplete="name"
            maxLength={contactLimits.name.max}
          />

          <ContactField
            {...sharedFieldProps}
            label="Email address"
            name="email"
            type="email"
            value={values.email}
            error={errors.email}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={contactLimits.email.max}
          />
        </div>

        <ContactField
          {...sharedFieldProps}
          label="Inquiry type"
          name="inquiryType"
          type="select"
          value={values.inquiryType}
          error={errors.inquiryType}
          placeholder="Select an inquiry type"
          options={inquiryTypes}
        />

        <ContactField
          {...sharedFieldProps}
          label="Subject"
          name="subject"
          value={values.subject}
          error={errors.subject}
          placeholder="What would you like to discuss?"
          maxLength={contactLimits.subject.max}
        />

        <ContactField
          {...sharedFieldProps}
          label="Your message"
          name="message"
          type="textarea"
          value={values.message}
          error={errors.message}
          placeholder="Tell me more about your project, opportunity or idea..."
          maxLength={contactLimits.message.max}
        />

        <ContactFeedback feedback={feedback} />

        <div className="contact-form-actions">
          <button
            type="submit"
            className="contact-submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2
                  size={19}
                  className="contact-spinner"
                  aria-hidden="true"
                />

                Processing...
              </>
            ) : (
              <>
                Send message

                <Send
                  size={18}
                  aria-hidden="true"
                />
              </>
            )}
          </button>

          <button
            type="button"
            className="contact-reset-button"
            onClick={resetForm}
            disabled={isSubmitting}
          >
            <RotateCcw
              size={17}
              aria-hidden="true"
            />

            Reset
          </button>
        </div>

        <div className="contact-privacy-note">
          <ShieldCheck
            size={17}
            aria-hidden="true"
          />

          <p>
            Preview mode. Your message is not
            transmitted or stored.
          </p>
        </div>
      </form>
    </div>
  )
}