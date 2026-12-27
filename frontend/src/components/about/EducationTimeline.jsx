
import {
  GraduationCap,
  Cloud,
  Languages,
  School,
  CalendarDays,
  CheckCircle2,
  Clock3,
} from 'lucide-react'

import { education } from '../../data/education'

const iconMap = {
  graduation: GraduationCap,
  cloud: Cloud,
  languages: Languages,
  school: School,
}

function EducationTimeline() {
  return (
    <section
      className="about-section"
      aria-labelledby="education-title"
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">
          <span />
          04 / Academic background
        </p>

        <h2 id="education-title">
          The learning <span>journey.</span>
        </h2>

        <p>
          My academic qualifications and
          educational development.
        </p>

      </div>

      <ol className="about-education-timeline">

        <li
          className="about-timeline-decoration"
          aria-hidden="true"
        >
          <div className="about-timeline-track" />
          <div className="about-timeline-fill" />
        </li>

        {education.map((item) => {
          const Icon =
            iconMap[item.icon] || GraduationCap

          const completed =
            item.status === 'Completed'

          return (
            <li
              key={item.id}
              className="about-timeline-item about-reveal"
            >

              <div
                className="about-timeline-marker"
                aria-hidden="true"
              >
                <Icon size={23} />
              </div>

              <article className="about-panel about-education-card">

                <div className="about-education-top">

                  <span className="about-education-date">
                    <CalendarDays size={15} />
                    {item.period}
                  </span>

                  <span
                    className={
                      `about-education-status ${
                        completed
                          ? 'completed'
                          : 'in-progress'
                      }`
                    }
                  >
                    {completed ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock3 size={14} />
                    )}

                    {item.status}
                  </span>

                </div>

                <h3>{item.qualification}</h3>

                <p className="about-education-institution">
                  {item.institution}
                </p>

                <p className="about-education-description">
                  {item.description}
                </p>

                <ul
                  className="about-tags"
                  aria-label="Education highlights"
                >
                  {item.highlights.map((highlight) => (
                    <li key={highlight}>
                      {highlight}
                    </li>
                  ))}
                </ul>

              </article>

            </li>
          )
        })}

      </ol>

    </section>
  )
}

export default EducationTimeline
