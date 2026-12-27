
import { Link } from 'react-router-dom'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { Mail, ArrowUp } from 'lucide-react'
import { profile } from '../../config/profile'

function Footer() {
  const year = new Date().getFullYear()

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'instant' : 'smooth',
    })
  }

  return (
    <footer className="border-t border-[var(--color-border)] bg-panel">

      <div className="site-container py-12">

        <div className="grid gap-10 md:grid-cols-3">

          <div>
            <Link
              to="/"
              className="font-display text-2xl font-bold"
            >
              <span className="font-display font-bold">
  Abdullah <span className="text-brand">Faris</span>
</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm text-subtle">
              Building modern digital experiences
              through design, technology and creativity.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-base font-semibold">
              Navigation
            </h2>

            <div className="flex flex-col items-start gap-3 text-sm text-subtle">
              <Link to="/" className="hover:text-brand">
                Home
              </Link>

              <Link to="/projects" className="hover:text-brand">
                Projects
              </Link>

              <Link to="/about" className="hover:text-brand">
                About & Contact
              </Link>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-base font-semibold">
              Connect
            </h2>

            <div className="flex items-center gap-4 text-subtle">

              <a
                href={profile.socials.github.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="hover:text-brand"
              >
                <FaGithub size={22} />
              </a>

              <a
                href={profile.socials.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="hover:text-brand"
              >
                <FaLinkedin size={22} />
              </a>

              <Link
                
                to={`mailto:${profile.email}`}
                aria-label="Contact me"
                className="hover:text-brand"
              >
                <Mail size={22} />
              </Link>

            </div>
          </div>

        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6">

          <p className="text-xs text-subtle">
            © {year} {profile.name}.
            All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 text-xs text-subtle hover:text-brand"
          >
            Back to top
            <ArrowUp size={16} aria-hidden="true" />
          </button>

        </div>

      </div>

    </footer>
  )
}

export default Footer
