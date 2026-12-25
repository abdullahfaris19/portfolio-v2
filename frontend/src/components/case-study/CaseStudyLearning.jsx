
import {
  GraduationCap,
  CheckCircle2,
} from 'lucide-react'

function CaseStudyLearning({ learning }) {
  return (
    <section
      id="learning"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="learning-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          10 / Reflection
        </p>

        <h2 id="learning-heading">
          Learning outcomes
        </h2>

        <p>
          Knowledge and practical skills
          developed through this project.
        </p>

      </div>

      <div className="case-learning-card case-reveal">

        <div className="case-learning-header">

          <div className="case-feature-icon">
            <GraduationCap
              size={30}
              aria-hidden="true"
            />
          </div>

          <div>
            <h3>What I learned</h3>
            <p>Growing through practical development.</p>
          </div>

        </div>

        <ul className="case-learning-list">

          {learning.map((item) => (

            <li key={item}>

              <CheckCircle2
                size={19}
                aria-hidden="true"
              />

              <span>{item}</span>

            </li>

          ))}

        </ul>

      </div>

    </section>
  )
}

export default CaseStudyLearning
