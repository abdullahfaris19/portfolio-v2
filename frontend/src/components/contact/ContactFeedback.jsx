import {
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react'

export default function ContactFeedback({
  feedback,
}) {
  if (!feedback) {
    return null
  }

  const isSuccess = feedback.type === 'success'
  const isSimulated = Boolean(feedback.simulated)

  const FeedbackIcon = isSimulated
    ? Info
    : isSuccess
      ? CheckCircle2
      : AlertCircle

  return (
    <div
      className={`contact-feedback ${
        isSimulated
          ? 'contact-feedback-preview'
          : isSuccess
            ? 'contact-feedback-success'
            : 'contact-feedback-error'
      }`}
      role={isSuccess ? 'status' : 'alert'}
    >
      <FeedbackIcon
        size={22}
        aria-hidden="true"
      />

      <div>
        <h4>
          {isSimulated
            ? 'Preview submission successful'
            : isSuccess
              ? 'Message sent successfully'
              : 'Please check your details'}
        </h4>

        <p>{feedback.message}</p>
      </div>
    </div>
  )
}