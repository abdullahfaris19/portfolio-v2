
import { Link } from 'react-router-dom'
import { profile } from '../../config/profile'

import {
  ArrowUpRight,
  FileText,
  Mail,
} from 'lucide-react'

import {
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa'

function HeroContent() {
  return (
    <div className="hero-content">

      {/* Borderless opportunity indicator */}
      <div className="hero-availability hero-reveal">

        <span
          className="hero-status-dot"
          aria-hidden="true"
        />

        <span>Open to opportunities</span>

      </div>

      {/* Personal introduction */}
      <p className="hero-eyebrow hero-reveal">
        Hello, I'm {profile.name}
      </p>

      {/* Main heading */}
      <h1 className="hero-title">

        <span className="hero-title-mask">
          <span className="hero-title-line">
            I build digital
          </span>
        </span>

        <span className="hero-title-mask">
          <span className="hero-title-line">
            experiences
          </span>
        </span>

        <span className="hero-title-mask">
          <span className="hero-title-line hero-gradient-text">
            that matter.
          </span>
        </span>

      </h1>

      {/* Description */}
      <p className="hero-description hero-reveal">

        Aspiring software engineer passionate about
        full-stack development, creative interfaces
        and modern web technologies.

        I turn ideas into meaningful digital
        experiences.

      </p>

      {/* Call-to-action buttons */}
      <div className="hero-actions hero-reveal">

        <Link
          to="/projects"
          className="hero-primary-button"
        >

          Explore Projects

          <ArrowUpRight
            size={19}
            aria-hidden="true"
          />

        </Link>

        <a
          href={profile.socials.github.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hero-secondary-button"
        >

          <FaGithub
            size={20}
            aria-hidden="true"
          />

          GitHub

        </a>

      </div>

      <Link
  to="/about#professional-profile"
  className="hero-cv-link"
>
  <FileText size={18} aria-hidden="true" />

  View CV

  <ArrowUpRight size={16} aria-hidden="true" />
</Link>

      {/* Social links */}
      <div className="hero-socials hero-reveal">

        <span className="hero-social-label">
          Find me on
        </span>

        <span
          className="hero-social-divider"
          aria-hidden="true"
        />

        <a
          href={profile.socials.github.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          className="hero-social-link"
        >
          <FaGithub
            size={21}
            aria-hidden="true"
          />
        </a>

        <a
          href={profile.socials.linkedin.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          className="hero-social-link"
        >
          <FaLinkedin
            size={21}
            aria-hidden="true"
          />
        </a>

        <Link
          to="/about#contact"
          aria-label="Contact me"
          className="hero-social-link"
        >
          <Mail
            to="/about#contact"
            size={21}
            aria-hidden="true"
          />
        </Link>

      </div>

    </div>
  )
}

export default HeroContent
