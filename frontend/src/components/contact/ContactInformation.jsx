import {
  Mail,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Globe,
} from 'lucide-react'

import {
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa'

import { profile } from '../../config/profile'

const opportunities = [
  'Software Engineering Internships',
  'Full-Stack Development',
  'Frontend Freelance Projects',
  'Creative Web Development',
]

export default function ContactInformation() {
  return (
    <aside className="contact-information">
      <div className="contact-info-card contact-reveal">
        <div className="contact-panel-icon">
          <Mail size={23} aria-hidden="true" />
        </div>

        <h3>Contact information</h3>

        <p>
          Prefer a direct conversation? Connect with me
          through any of these channels.
        </p>

        <div className="contact-info-list">
          <a
            href={`mailto:${profile.email}`}
            className="contact-info-link"
          >
            <div className="contact-info-icon">
              <Mail size={19} aria-hidden="true" />
            </div>

            <div className="contact-info-text">
              <span>Email address</span>

              <strong>{profile.email}</strong>
            </div>

            <ArrowUpRight
              size={17}
              aria-hidden="true"
            />
          </a>

          <div className="contact-info-link">
            <div className="contact-info-icon">
              <MapPin size={19} aria-hidden="true" />
            </div>

            <div className="contact-info-text">
              <span>Based in</span>

              <strong>{profile.location}</strong>
            </div>
          </div>

          <div className="contact-info-link">
            <div className="contact-info-icon">
              <Globe size={19} aria-hidden="true" />
            </div>

            <div className="contact-info-text">
              <span>Work preferences</span>

              <strong>Open to remote opportunities</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="contact-info-card contact-reveal">
        <div className="contact-panel-icon">
          <BriefcaseBusiness
            size={23}
            aria-hidden="true"
          />
        </div>

        <h3>Open to opportunities</h3>

        <div className="contact-availability">
          <span
            className="contact-availability-dot"
            aria-hidden="true"
          />

          Available for opportunities
        </div>

        <ul className="contact-opportunity-list">
          {opportunities.map((opportunity) => (
            <li key={opportunity}>
              <span aria-hidden="true" />

              {opportunity}
            </li>
          ))}
        </ul>
      </div>

      <div className="contact-info-card contact-reveal">
        <h3>Find me online</h3>

        <div className="contact-social-links">
          <a
            href={profile.socials.github.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub size={21} aria-hidden="true" />

            <span>GitHub</span>

            <ArrowUpRight
              size={16}
              aria-hidden="true"
            />
          </a>

          <a
            href={profile.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedin size={21} aria-hidden="true" />

            <span>LinkedIn</span>

            <ArrowUpRight
              size={16}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </aside>
  )
}