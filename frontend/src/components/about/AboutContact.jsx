
import {
  Mail,
  ArrowUpRight,
} from 'lucide-react'

import {
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa'


import { profile } from '../../config/profile'

function AboutContact() {
  return (
    <section
      id="contact"
      className="about-section about-contact-section"
      aria-labelledby="about-contact-title"
      tabIndex={-1}
    >

      <div className="about-panel about-contact-panel about-reveal">

        <div>

          <p className="about-eyebrow">
            <span />
            09 / Get in touch
          </p>

          <h2 id="about-contact-title">
            Let&apos;s build
            <span> something.</span>
          </h2>

          <p>
            I am open to internship opportunities,
            collaborations and conversations about
            software development.
          </p>

        </div>

        <div className="about-contact-links">

          <a
            href={`mailto:${profile.email}`}
            className="about-button about-button-primary"
          >
            <Mail size={19} />
            Contact me
            <ArrowUpRight size={17} />
          </a>

          <a
            href={profile.socials.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="about-button about-button-secondary"
          >
            <FaGithub size={19} />
            GitHub
          </a>

          <a
            href={profile.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            className="about-button about-button-secondary"
          >
            <FaLinkedin size={19} />
            LinkedIn
          </a>

        </div>

      </div>

    </section>
  )
}

export default AboutContact
