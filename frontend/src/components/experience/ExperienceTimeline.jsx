
import {
  BriefcaseBusiness,
} from 'lucide-react'

import {
  getExperiences,
} from '../../data/experience'

import ExperienceCard from './ExperienceCard'

function ExperienceTimeline() {
  const experiences = getExperiences()

  return (
    <section
      id="experience"
      className="about-section experience-section"
      aria-labelledby="experience-title"
      tabIndex={-1}
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">
          <span />
          05 / Professional experience
        </p>

        <h2 id="experience-title">
          Learning by <span>building.</span>
        </h2>

        <p>
          Turning academic knowledge into practical
          development experience through real-world
          projects and continuous learning.
        </p>

      </div>

      {experiences.length > 0 ? (

        <div className="experience-timeline">

          <div
            className="experience-timeline-track"
            aria-hidden="true"
          >

            <div className="experience-timeline-fill" />

          </div>

          <ol className="experience-timeline-list">

            {experiences.map((experience) => (

              <li
                key={experience.id}
                className="experience-timeline-item"
              >

                <div
                  className="experience-timeline-marker"
                  aria-hidden="true"
                >
                  <BriefcaseBusiness size={22} />
                </div>

                <div className="about-reveal experience-card-wrapper">

                  <ExperienceCard
                    experience={experience}
                    defaultExpanded={false}
                  />

                </div>

              </li>

            ))}

          </ol>

        </div>

      ) : (

        <div className="about-panel experience-empty-state">

          <BriefcaseBusiness
            size={36}
            aria-hidden="true"
          />

          <h3>My professional journey</h3>

          <p>
            Professional experience will be added here.
          </p>

        </div>

      )}

    </section>
  )
}

export default ExperienceTimeline
