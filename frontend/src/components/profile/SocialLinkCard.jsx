
import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  ArrowUpRight,
  Mail,
  Copy,
  Check,
  BriefcaseBusiness,
  Globe,
} from 'lucide-react'

import {
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa'

const socialIcons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  email: Mail,
  fiverr: BriefcaseBusiness,
}

function SocialLinkCard({ social }) {
  const [copyStatus, setCopyStatus] =
    useState('idle')

  const timeoutRef = useRef(null)
  const mountedRef = useRef(false)

  const Icon =
    socialIcons[social.id] || Globe

  const isEmail = social.id === 'email'

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  async function copyEmail() {
    try {
      if (!navigator.clipboard) {
        throw new Error(
          'Clipboard unavailable'
        )
      }

      await navigator.clipboard.writeText(
        social.username
      )

      if (!mountedRef.current) return

      setCopyStatus('copied')

    } catch {
      if (!mountedRef.current) return

      setCopyStatus('error')
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setCopyStatus('idle')
    }, 2500)
  }

  return (
    <article
      className={
        `social-link-card social-link-${social.id}`
      }
    >

      <a
        href={social.url}
        target={isEmail ? undefined : '_blank'}
        rel={
          isEmail
            ? undefined
            : 'noopener noreferrer'
        }
        className="social-link-main"
        aria-label={
          isEmail
            ? `Email ${social.username}`
            : `Visit my ${social.name} profile`
        }
      >

        <div className="social-link-top">

          <div className="social-link-icon">

            <Icon
              size={27}
              aria-hidden="true"
            />

          </div>

          <ArrowUpRight
            size={20}
            className="social-link-arrow"
            aria-hidden="true"
          />

        </div>

        <h4>{social.name}</h4>

        <p className="social-link-username">
          {social.username}
        </p>

        <p className="social-link-description">
          {social.description}
        </p>

      </a>

      {isEmail && (

        <div className="social-copy-container">

          <button
            type="button"
            className="social-copy-button"
            onClick={copyEmail}
          >

            {copyStatus === 'copied' ? (

              <Check
                size={16}
                aria-hidden="true"
              />

            ) : (

              <Copy
                size={16}
                aria-hidden="true"
              />

            )}

            {copyStatus === 'copied'
              ? 'Email copied'
              : 'Copy email address'}

          </button>

          <span
            className="profile-sr-only"
            role="status"
            aria-live="polite"
          >

            {copyStatus === 'copied' &&
              'Email address copied to clipboard'}

          </span>

          {copyStatus === 'error' && (

            <p
              className="social-copy-error"
              role="status"
            >
              Unable to copy automatically.
              Please select and copy the email address.
            </p>

          )}

        </div>

      )}

    </article>
  )
}

export default SocialLinkCard
