
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Layers,
  Code2,
  FolderCode,
} from 'lucide-react'

import { FaGithub } from 'react-icons/fa'

import ProjectPreview from '../projects/ProjectPreview'

function CaseStudyHero({
  project,
  study,
  index,
}) {
  const statistics = [
    {
      label: 'Project type',
      value: study.type,
      Icon: Layers,
    },
    {
      label: 'My role',
      value: study.role,
      Icon: BriefcaseBusiness,
    },
    {
      label: 'Context',
      value: study.context,
      Icon: FolderCode,
    },
    {
      label: 'Technologies',
      value: `${study.stack.length} technologies`,
      Icon: Code2,
    },
  ]

  return (
    <header className="case-hero">

      <Link
        to="/projects"
        className="case-back-link case-hero-reveal"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to Projects
      </Link>

      <div className="case-hero-meta case-hero-reveal">

        <p className="case-eyebrow">
          {
  Number.isInteger(index)
    ? `${String(index + 1).padStart(2, '0')} / `
    : ''
}

PROJECT CASE STUDY
        </p>

        <span className="case-project-status">
          <span aria-hidden="true" />
          {project.status}
        </span>

      </div>

      <h1 className="case-hero-title case-hero-reveal">
        {project.title}
      </h1>

      <p className="case-hero-description case-hero-reveal">
        {study.tagline}
      </p>

      <div className="case-hero-tags case-hero-reveal">

        <span>{project.category}</span>

        {(project.technologies || []).map(
          (technology) => (
            <span key={technology}>
              {technology}
            </span>
          )
        )}

      </div>

      {(project.liveUrl || project.githubUrl) && (

        <div className="case-hero-actions case-hero-reveal">

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="case-button case-button-primary"
            >
              Live Demo
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="case-button case-button-secondary"
            >
              <FaGithub size={18} aria-hidden="true" />
              Source Code
            </a>
          )}

        </div>

      )}

      <div className="case-hero-preview case-hero-reveal">

        <ProjectPreview project={project} />

      </div>

      <div className="case-stat-grid">

        {statistics
  .filter(
    ({ value }) =>
      project.source !== 'api' ||
      Boolean(value)
  )
  .map(
          ({ label, value, Icon }) => (

            <div
              key={label}
              className="case-stat-card case-hero-reveal"
            >
              <Icon size={23} aria-hidden="true" />
              <span>{label}</span>
              <strong>{value}</strong>
            </div>

          )
        )}

      </div>

    </header>
  )
}

export default CaseStudyHero
