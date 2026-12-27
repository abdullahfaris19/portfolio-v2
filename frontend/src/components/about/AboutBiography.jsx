
import {
  GraduationCap,
  MapPin,
  Code2,
  BriefcaseBusiness,
} from 'lucide-react'

import { profile } from '../../data/profile'

function AboutBiography() {
  const details = [
    {
      icon: GraduationCap,
      label: 'Education',
      value: 'Management & Information Technology',
    },
    {
      icon: MapPin,
      label: 'Based in',
      value: profile.location,
    },
    {
      icon: Code2,
      label: 'Current focus',
      value: profile.focus,
    },
    {
      icon: BriefcaseBusiness,
      label: 'Career direction',
      value: 'Software Engineering',
    },
  ]

  return (
    <section
      id="about-biography"
      className="about-section"
      tabIndex={-1}
      aria-labelledby="biography-title"
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">
          <span />
          02 / My story
        </p>

        <h2 id="biography-title">
          A little about <span>me.</span>
        </h2>

        <p>
          My background, interests and the motivation
          behind my work.
        </p>

      </div>

      <div className="about-biography-grid">

        <article className="about-panel about-biography-text about-reveal">

          <span className="about-panel-label">
            Hello, I&apos;m Abdullah Faris
          </span>

          {profile.biography.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

        </article>

        <div className="about-personal-details">

          {details.map(({ icon: Icon, label, value }) => (

            <article
              key={label}
              className="about-panel about-detail-card about-reveal"
            >

              <div className="about-icon-box">
                <Icon size={22} aria-hidden="true" />
              </div>

              <div>
                <p>{label}</p>
                <h3>{value}</h3>
              </div>

            </article>

          ))}

        </div>

      </div>

    </section>
  )
}

export default AboutBiography
