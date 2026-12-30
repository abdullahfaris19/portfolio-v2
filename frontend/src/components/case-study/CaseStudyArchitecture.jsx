
import {
  Users,
  Monitor,
  Server,
  Database,
  Code2,
  ArrowDown,
  ArrowRight,
} from 'lucide-react'

const architectureIcons = {
  users: Users,
  monitor: Monitor,
  server: Server,
  database: Database,
  code: Code2,
}

function CaseStudyArchitecture({
  architecture,
  status,
}) {
  return (
    <section
      id="architecture"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="architecture-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          05 / System design
        </p>

        <h2 id="architecture-heading">
          Project architecture
        </h2>

        <p>
          A simplified representation of the
          application layers and their responsibilities.
        </p>

      </div>

      <figure className="case-architecture case-reveal">

        <figcaption className="case-architecture-label">
          {status}
        </figcaption>

        <ol
  className="case-architecture-flow"
  data-layout={
    architecture.length > 4
      ? 'vertical'
      : undefined
  }
>

          {architecture.map((node, index) => {
            const Icon =
              architectureIcons[node.icon] || Code2

            return (
              <li
                key={node.key || node.title}
                className="case-architecture-step"
              >

                <div className="case-architecture-node">

                  <span className="case-architecture-number">
                    LAYER {index + 1}
                  </span>

                  <Icon
                    size={30}
                    aria-hidden="true"
                  />

                  <h3>{node.title}</h3>

                  <p>{node.detail}</p>

                </div>

                {index < architecture.length - 1 && (

                  <div
                    className="case-architecture-connector"
                    aria-hidden="true"
                  >

                    <ArrowRight
                      className="case-arrow-desktop"
                      size={20}
                    />

                    <ArrowDown
                      className="case-arrow-mobile"
                      size={20}
                    />

                  </div>

                )}

              </li>
            )
          })}

        </ol>

        <p className="case-architecture-note">
          Conceptual application layers.
          Not a complete deployment or security diagram.
        </p>

      </figure>

    </section>
  )
}

export default CaseStudyArchitecture
