
import {
  TriangleAlert,
  Lightbulb,
} from 'lucide-react'

function CaseStudyChallenges({ challenges }) {
  return (
    <section
      id="challenges"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="challenges-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          09 / Problem solving
        </p>

        <h2 id="challenges-heading">
          Challenges and solutions
        </h2>

        <p>
          Technical challenges encountered
          or considered during development.
        </p>

      </div>

      <div className="case-challenges-grid">

        {challenges.map((challenge, index) => (

          <article
            key={challenge.key || challenge.title}
            className="case-challenge-card case-reveal"
          >

            <div className="case-challenge-heading">

              <span className="case-eyebrow">
                Challenge {String(index + 1).padStart(2, '0')}
              </span>

              <h3>{challenge.title}</h3>

            </div>

            <div className="case-challenge-problem">

              <h4>
                <TriangleAlert
                  size={18}
                  aria-hidden="true"
                />
                Problem
              </h4>

              <p>{challenge.problem}</p>

            </div>

            <div className="case-challenge-solution">

              <h4>
                <Lightbulb
                  size={18}
                  aria-hidden="true"
                />
                Solution or approach
              </h4>

              <p>{challenge.solution}</p>

            </div>

          </article>

        ))}

      </div>

    </section>
  )
}

export default CaseStudyChallenges
