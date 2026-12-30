import { useRef } from 'react'

import {
  Award,
  Cloud,
  Languages,
  GraduationCap,
  School,
  ExternalLink,
} from 'lucide-react'

import {
  qualifications,
} from '../../data/education'

import {
  getSafeCredentialUrl,
} from '../../utils/educationAdapter'

import useEducationReveal from '../../hooks/useEducationReveal'

import EducationContentFeedback from './EducationContentFeedback'

const iconMap = {
  award: Award,
  cloud: Cloud,
  languages: Languages,
  graduation: GraduationCap,
  school: School,
}

// ======================================
// QUALIFICATION CARD
// ======================================

function QualificationCard({ item }) {

  const Icon =
    Object.hasOwn(iconMap, item.icon)
      ? iconMap[item.icon]
      : Award

  const credentialUrl =
    getSafeCredentialUrl(
      item.credentialUrl
    )

  return (
    <article

      className="about-panel about-qualification-card about-reveal education-content-reveal"
    >

      <div className="about-qualification-top">

        <div className="about-icon-box">

          <Icon
            size={26}
            aria-hidden="true"
          />

        </div>

        <span className="about-qualification-type">
          {item.type}
        </span>

      </div>

      <h3>{item.title}</h3>

      {item.issuer && (

        <p>{item.issuer}</p>

      )}

      {item.grade && (

        <div className="education-qualification-grade">

          <Award
            size={16}
            aria-hidden="true"
          />

          {item.grade}

        </div>

      )}

      <div className="about-qualification-footer">

        <span>{item.date}</span>

        {credentialUrl && (

          <a

            href={credentialUrl}

            target="_blank"

            rel="noopener noreferrer"

            aria-label={`View credential: ${item.title}`}
          >

            <ExternalLink
              size={17}
              aria-hidden="true"
            />

          </a>

        )}

      </div>

    </article>
  )
}

// ======================================
// QUALIFICATIONS SECTION
// ======================================

function Qualifications({

  content = null,

}) {

  const sectionRef =
    useRef(null)

  const items =
    content
      ? content.qualifications
      : qualifications

  const loading =
    content?.loading === true

  const error =
    content?.error || null

  const state =
    loading
      ? 'loading'
      : error
        ? 'error'
        : 'ready'

  useEducationReveal(

    sectionRef,

    items,

    false,

    state
  )

  return (
    <section

      ref={sectionRef}

      className="about-section"

      aria-labelledby="qualifications-title"
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">

          <span />

          06 / Qualifications

        </p>

        <h2 id="qualifications-title">

          Milestones &amp; <span>achievements.</span>

        </h2>

        <p>

          Academic accomplishments that reflect
          my commitment to continuous learning.

        </p>

      </div>

      <div aria-busy={loading}>

        {loading || error || items.length === 0 ? (

          <EducationContentFeedback

            qualifications

            loading={loading}

            error={error}

            reload={content?.reload}
          />

        ) : (

          <div className="about-qualification-grid">

            {items.map((item) => (

              <QualificationCard

                key={item.id}

                item={item}
              />

            ))}

          </div>

        )}

      </div>

    </section>
  )
}

export default Qualifications