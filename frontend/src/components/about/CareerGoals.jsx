
import { Link } from 'react-router-dom'

import {
  Code2,
  Layers3,
  Sparkles,
  ArrowUpRight,
  Target,
} from 'lucide-react'

import { careerGoals } from '../../data/profile'

const iconMap = {
  code: Code2,
  layers: Layers3,
  sparkles: Sparkles,
}

function CareerGoals() {
  return (
    <section
      className="about-section"
      aria-labelledby="career-title"
    >

      <div className="about-career-panel about-panel about-reveal">

        <div
          className="about-career-decoration"
          aria-hidden="true"
        >
          <Target strokeWidth={0.5} />
        </div>

        <div className="about-section-heading">

          <p className="about-eyebrow">
            <span />
            07 / Looking ahead
          </p>

          <h2 id="career-title">
            Building a future
            <br />
            <span>in technology.</span>
          </h2>

          <p>
            My goal is to grow into a software engineer
            who combines technical knowledge, creativity
            and practical problem solving to build
            meaningful digital products.
          </p>

        </div>

        <div className="about-career-grid">

          {careerGoals.map((goal) => {
            const Icon = iconMap[goal.icon] || Target

            return (
              <article
                key={goal.id}
                className="about-career-card"
              >

                <Icon size={27} aria-hidden="true" />

                <h3>{goal.title}</h3>

                <p>{goal.description}</p>

              </article>
            )
          })}

        </div>

        <Link
          to="/projects"
          className="about-button about-button-primary"
        >
          Explore my work
          <ArrowUpRight size={18} />
        </Link>

      </div>

    </section>
  )
}

export default CareerGoals
