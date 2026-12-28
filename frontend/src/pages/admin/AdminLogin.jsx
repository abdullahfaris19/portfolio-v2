import { useRef, useState } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

gsap.registerPlugin(useGSAP)

function validateForm(email, password) {
  const errors = {}

  if (!email.trim()) {
    errors.email = 'Email address is required.'
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.trim()
    )
  ) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  } else if (
    new TextEncoder().encode(password).length > 72
  ) {
    errors.password = 'Password is too long.'
  }

  return errors
}

export default function AdminLogin() {
  const containerRef = useRef(null)

  const {
    login,
    busy,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] =
    useState(false)

  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')

  const submitting = busy === 'login'

  // Accessible GSAP entrance animation.
  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        gsap.from(
          '.admin-login-intro, .admin-login-card',

          {
            opacity: 0,
            y: 25,
            duration: 0.75,
            stagger: 0.14,
            ease: 'power3.out',
          }
        )
      }
    )

    return () => media.revert()

  }, {
    scope: containerRef,
  })

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitting) return

    const validationErrors =
      validateForm(email, password)

    setErrors(validationErrors)
    setError('')

    if (Object.keys(validationErrors).length) {
      const firstField =
        validationErrors.email
          ? 'admin-email'
          : 'admin-password'

      document.getElementById(firstField)?.focus()

      return
    }

    try {
      await login({
        email,
        password,
      })

    } catch (loginError) {
      setError(loginError.message)

    } finally {
      setPassword('')
    }
  }

  return (
    <div
      ref={containerRef}
      className="admin-login"
    >

      <section className="admin-login-intro">

        <div className="admin-security-icon admin-security-icon-large">
          <ShieldCheck
            size={48}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <h1>
          Portfolio
          <br />
          <span className="admin-accent">
            management.
          </span>
        </h1>

        <p>
          Manage your projects, technical skills,
          professional experience and education
          from one secure workspace.
        </p>

        <div className="admin-security-note">
          <LockKeyhole size={17} aria-hidden="true" />

          <span>Restricted administrator access</span>
        </div>

      </section>

      <section
        className="admin-login-card"
        aria-labelledby="admin-login-heading"
      >

        <div className="admin-login-heading">

          <h2 id="admin-login-heading">
            Welcome back
          </h2>

          <p>
            Sign in to your administrator account.
          </p>

        </div>

        {error && (
          <div
            className="admin-alert"
            role="alert"
          >
            {error}
          </div>
        )}

        <form
          className="admin-login-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
        >

          <div className="admin-field">

            <label htmlFor="admin-email">
              Email address
            </label>

            <div className="admin-input-wrap">

              <Mail
                size={18}
                aria-hidden="true"
                className="admin-input-icon"
              />

              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="Enter your email"
                value={email}
                disabled={submitting}
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email
                    ? 'admin-email-error'
                    : undefined
                }
                onChange={(event) => {
                  setEmail(event.target.value)

                  setErrors((previous) => ({
                    ...previous,
                    email: '',
                  }))
                }}
              />

            </div>

            {errors.email && (
              <p
                id="admin-email-error"
                className="admin-field-error"
              >
                {errors.email}
              </p>
            )}

          </div>

          <div className="admin-field">

            <label htmlFor="admin-password">
              Password
            </label>

            <div className="admin-input-wrap">

              <LockKeyhole
                size={18}
                aria-hidden="true"
                className="admin-input-icon"
              />

              <input
                id="admin-password"
                name="password"
                type={
                  showPassword ? 'text' : 'password'
                }
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                disabled={submitting}
                required
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password
                    ? 'admin-password-error'
                    : undefined
                }
                onChange={(event) => {
                  setPassword(event.target.value)

                  setErrors((previous) => ({
                    ...previous,
                    password: '',
                  }))
                }}
              />

              <button
                className="admin-password-toggle"
                type="button"
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                aria-pressed={showPassword}
                onClick={() => {
                  setShowPassword((previous) => !previous)
                }}
                disabled={submitting}
              >
                {showPassword ? (
                  <EyeOff size={19} aria-hidden="true" />
                ) : (
                  <Eye size={19} aria-hidden="true" />
                )}
              </button>

            </div>

            {errors.password && (
              <p
                id="admin-password-error"
                className="admin-field-error"
              >
                {errors.password}
              </p>
            )}

          </div>

          <button
            type="submit"
            className="admin-primary-button"
            disabled={submitting}
          >

            {submitting ? (
              <>
                <span
                  className="admin-spinner"
                  aria-hidden="true"
                />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight
                  size={19}
                  aria-hidden="true"
                />
              </>
            )}

          </button>

        </form>

      </section>

    </div>
  )
}