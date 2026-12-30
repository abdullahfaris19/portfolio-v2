
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  FolderCode,
  Layers,
  Code2,
} from 'lucide-react'

function ProjectsHeader({
  totalProjects,
  featuredCount,
  technologyCount,
}) {
  const statistics = [
    {
      label: 'Projects',
      value: totalProjects,
      Icon: FolderCode,
    },
    {
      label: 'Featured',
      value: featuredCount,
      Icon: Layers,
    },
    {
      label: 'Technologies',
      value: technologyCount,
      Icon: Code2,
    },
  ]

  return (
    <header className="projects-page-header">

      <Link
        to="/"
        className="projects-back-link projects-header-reveal"
      >
        <ArrowLeft
          size={16}
          aria-hidden="true"
        />

        Back to Home
      </Link>

      <div className="projects-header-layout">

        <div className="projects-header-content">

          <p className="projects-page-eyebrow projects-header-reveal">
            My Portfolio / Projects
          </p>

          <h1 className="projects-page-title">

            <span className="projects-title-mask">
              <span className="projects-title-line">
                Things I've
              </span>
            </span>

            <span className="projects-title-mask">
              <span className="projects-title-line gradient-text">
                built.
              </span>
            </span>

          </h1>

          <p className="projects-page-description projects-header-reveal">
            Explore my collection of web
            applications, creative interfaces
            and full-stack development projects.
            Each project represents a step forward
            in my journey as a software developer.
          </p>

        </div>

        <div className="projects-header-stats">

          {statistics.map(
            ({ label, value, Icon }) => (

              <div
                key={label}
                className="projects-stat-card projects-header-reveal"
              >

                <Icon
                  size={23}
                  aria-hidden="true"
                />

                <strong>
                  {
  value == null
    ? '—'
    : String(value).padStart(2, '0')
}
                </strong>

                <span>{label}</span>

              </div>

            )
          )}

        </div>

      </div>

    </header>
  )
}

export default ProjectsHeader
