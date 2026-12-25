
import {
  CheckCircle2,
  CircleDashed,
  Clock3,
} from 'lucide-react'

function CaseStudyTimeline({ timeline }) {
  return (
    <section
      id="timeline"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="timeline-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          08 / Development journey
        </p>

        <h2 id="timeline-heading">
          Development timeline
        </h2>

        <p>
          From initial planning to
          application development.
        </p>

      </div>

      <ol className="case-timeline">

        {timeline.map((milestone) => {
          const completed =
            milestone.status === 'Completed'

          const inProgress =
            milestone.status === 'In Development'

          const Icon = completed
            ? CheckCircle2
            : inProgress
              ? Clock3
              : CircleDashed

          return (
            <li
              key={milestone.phase}
              className="case-timeline-item case-reveal"
            >

              <div
                className={
                  `case-timeline-marker ${
                    completed ? 'is-completed' : ''
                  }`
                }
              >
                <Icon
                  size={20}
                  aria-hidden="true"
                />
              </div>

              <div className="case-timeline-card">

                <div className="case-timeline-meta">

                  <span className="case-eyebrow">
                    Phase {milestone.phase}
                  </span>

                  <span
                    className={
                      `case-status ${
                        milestone.status
                          .toLowerCase()
                          .replaceAll(' ', '-')
                      }`
                    }
                  >
                    {milestone.status}
                  </span>

                </div>

                <h3>{milestone.title}</h3>

                <p>{milestone.description}</p>

              </div>

            </li>
          )
        })}

      </ol>

    </section>
  )
}

export default CaseStudyTimeline
