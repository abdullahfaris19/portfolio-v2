import {
  ListChecks,
  CheckCircle2,
  Lightbulb,
  GraduationCap,
  Layers3,
  Trophy,
} from 'lucide-react'

import ExperienceMilestones from './ExperienceMilestones'

function ExperienceDetails({ experience }) {

  const {
    responsibilities = [],

    achievements = [],

    milestones = [],

    skills = [],

    learningOutcomes = [],

    plannedTechnologies = [],

  } = experience

  return (
    <div className="experience-details">

      {/* Key responsibilities */}

      {responsibilities.length > 0 && (

        <section className="experience-detail-section">

          <div className="experience-detail-heading">

            <ListChecks
              size={21}
              aria-hidden="true"
            />

            <h4>Key responsibilities</h4>

          </div>

          <div className="experience-responsibility-grid">

            {responsibilities.map((item) => (

              <article

                key={item.id}

                className="experience-responsibility-card"
              >

                <CheckCircle2
                  size={19}
                  aria-hidden="true"
                />

                <div>

                  {item.title && (
                    <h5>{item.title}</h5>
                  )}

                  <p>{item.description}</p>

                </div>

              </article>

            ))}

          </div>

        </section>

      )}

      {/* Achievements from MongoDB */}

      {achievements.length > 0 && (

        <section className="experience-detail-section">

          <div className="experience-detail-heading">

            <Trophy
              size={21}
              aria-hidden="true"
            />

            <h4>Achievements</h4>

          </div>

          <ul className="experience-learning-list">

            {achievements.map((achievement) => (

              <li key={achievement}>

                <CheckCircle2
                  size={18}
                  aria-hidden="true"
                />

                <span>{achievement}</span>

              </li>

            ))}

          </ul>

        </section>

      )}

      {/* Original milestone progress */}

      <ExperienceMilestones
        milestones={milestones}
      />

      {/* Skills developed */}

      {skills.length > 0 && (

        <section className="experience-detail-section">

          <div className="experience-detail-heading">

            <Lightbulb
              size={21}
              aria-hidden="true"
            />

            <h4>Skills developed</h4>

          </div>

          <ul className="experience-skills">

            {skills.map((skill) => (

              <li key={skill}>
                {skill}
              </li>

            ))}

          </ul>

        </section>

      )}

      {/* Learning outcomes */}

      {learningOutcomes.length > 0 && (

        <section className="experience-detail-section">

          <div className="experience-detail-heading">

            <GraduationCap
              size={21}
              aria-hidden="true"
            />

            <h4>Learning outcomes</h4>

          </div>

          <ul className="experience-learning-list">

            {learningOutcomes.map((outcome) => (

              <li key={outcome}>

                <CheckCircle2
                  size={18}
                  aria-hidden="true"
                />

                <span>{outcome}</span>

              </li>

            ))}

          </ul>

        </section>

      )}

      {/* Planned technologies */}

      {plannedTechnologies.length > 0 && (

        <section className="experience-detail-section">

          <div className="experience-detail-heading">

            <Layers3
              size={21}
              aria-hidden="true"
            />

            <h4>Planned technology integration</h4>

          </div>

          <p className="experience-planned-description">

            Technologies intended for upcoming
            backend and database development.

          </p>

          <ul className="experience-planned-technologies">

            {plannedTechnologies.map((technology) => (

              <li key={technology}>
                {technology}
              </li>

            ))}

          </ul>

        </section>

      )}

    </div>
  )
}

export default ExperienceDetails