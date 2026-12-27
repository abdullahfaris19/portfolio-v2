
import {
  CheckCircle2,
  CircleDashed,
  Clock3,
  Flag,
} from 'lucide-react'

import ExperienceStatus from './ExperienceStatus'

function ExperienceMilestones({ milestones = [] }) {
  if (milestones.length === 0) return null

  const completedCount = milestones.filter(
    (milestone) => milestone.status === 'Completed'
  ).length

  const progress = Math.round(
    (completedCount / milestones.length) * 100
  )

  return (
    <section className="experience-detail-section">

      <div className="experience-detail-heading">

        <Flag size={21} aria-hidden="true" />

        <h4>Development milestones</h4>

      </div>

      <div className="experience-progress-panel">

        <div className="experience-progress-header">

          <div>

            <p>Tracked milestone progress</p>

            <span>
              {completedCount} of {milestones.length}
              {' '}milestones completed
            </span>

          </div>

          <strong>{progress}%</strong>

        </div>

        <div
          className="experience-progress-track"
          role="progressbar"
          aria-label="Tracked development milestone progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >

          <div
            className="experience-progress-fill"
            style={{ width: `${progress}%` }}
          />

        </div>

      </div>

      <ol className="experience-milestones">

        {milestones.map((milestone) => {
          const completed =
            milestone.status === 'Completed'

          const ongoing =
            milestone.status === 'In Progress' ||
            milestone.status === 'Ongoing'

          const Icon = completed
            ? CheckCircle2
            : ongoing
              ? Clock3
              : CircleDashed

          return (
            <li
              key={milestone.id}
              className="experience-milestone"
            >

              <div
                className={
                  `experience-milestone-marker ${
                    completed
                      ? 'is-completed'
                      : ongoing
                        ? 'is-ongoing'
                        : ''
                  }`
                }
              >
                <Icon size={19} aria-hidden="true" />
              </div>

              <div className="experience-milestone-content">

                <div className="experience-milestone-top">

                  <span className="experience-phase">
                    {milestone.phase}
                  </span>

                  <ExperienceStatus
                    status={milestone.status}
                  />

                </div>

                <h5>{milestone.title}</h5>

                <p>{milestone.description}</p>

              </div>

            </li>
          )
        })}

      </ol>

    </section>
  )
}

export default ExperienceMilestones
