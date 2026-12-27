
import { Link } from 'react-router-dom'

import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
} from 'lucide-react'

import { profile } from '../../data/profile'

import ProfileCard from './ProfileCard'

function AboutHero() {
  const scrollToBiography = () => {
    const section =
      document.getElementById('about-biography')

    if (!section) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    section.focus({ preventScroll: true })

    section.scrollIntoView({
      behavior: reducedMotion ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <section
      className="about-hero"
      aria-labelledby="about-title"
    >

      <div className="about-hero-content">

        <Link
          to="/"
          className="about-back-link about-hero-reveal"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <p className="about-eyebrow about-hero-reveal">
          <span />
          01 / Get to know me
        </p>

        <h1 id="about-title">

          <span className="about-title-mask">
            <span className="about-title-line">
              Beyond the
            </span>
          </span>

          <span className="about-title-mask">
            <span className="about-title-line gradient-text">
              code.
            </span>
          </span>

        </h1>

        <h2 className="about-hero-subtitle about-hero-reveal">
          {profile.subtitle}
        </h2>

        <p className="about-hero-description about-hero-reveal">
          {profile.introduction}
        </p>

        <div className="about-hero-actions about-hero-reveal">

          <Link
            to="/projects"
            className="about-button about-button-primary"
          >
            Explore my projects
            <ArrowUpRight size={18} />
          </Link>

          <button
            type="button"
            className="about-button about-button-secondary"
            onClick={scrollToBiography}
          >
            My story
            <ArrowDown size={18} />
          </button>

        </div>

      </div>

      <div className="about-hero-profile about-hero-reveal">
        <ProfileCard />
      </div>

    </section>
  )
}

export default AboutHero
