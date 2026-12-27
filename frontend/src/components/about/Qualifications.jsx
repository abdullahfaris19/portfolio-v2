
import {
  Award,
  Cloud,
  Languages,
  ExternalLink,
} from 'lucide-react'

import {
  qualifications,
} from '../../data/education'

const iconMap = {
  award: Award,
  cloud: Cloud,
  languages: Languages,
}

function getSafeCredentialUrl(value) {
  if (!value) return null

  try {
    const url = new URL(value)

    return url.protocol === 'https:'
      ? url.href
      : null
  } catch {
    return null
  }
}

function Qualifications() {
  return (
    <section
      className="about-section"
      aria-labelledby="qualifications-title"
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">
          <span />
          05 / Qualifications
        </p>

        <h2 id="qualifications-title">
          Milestones &amp; <span>achievements.</span>
        </h2>

        <p>
          Academic accomplishments that reflect
          my commitment to continuous learning.
        </p>

      </div>

      <div className="about-qualification-grid">

        {qualifications.map((item) => {
          const Icon = iconMap[item.icon] || Award

          const credentialUrl =
            getSafeCredentialUrl(item.credentialUrl)

          return (
            <article
              key={item.id}
              className="about-panel about-qualification-card about-reveal"
            >

              <div className="about-qualification-top">

                <div className="about-icon-box">
                  <Icon size={26} aria-hidden="true" />
                </div>

                <span className="about-qualification-type">
                  {item.type}
                </span>

              </div>

              <h3>{item.title}</h3>

              <p>{item.issuer}</p>

              <div className="about-qualification-footer">

                <span>{item.date}</span>

                {credentialUrl && (

                  <a
                    href={credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View credential: ${item.title}`}
                  >
                    <ExternalLink size={17} />
                  </a>

                )}

              </div>

            </article>
          )
        })}

      </div>

    </section>
  )
}

export default Qualifications
