
import { useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  FolderCode,
} from 'lucide-react'

import { FaGithub } from 'react-icons/fa'

import Button from '../../components/ui/Button'
import GlassCard from '../../components/ui/GlassCard'

import { projects } from '../../data/projects'

import NotFound from './NotFound'

function ProjectDetails() {
  const { slug } = useParams()

  const project = projects.find(
    (item) => item.slug === slug
  )

  if (!project) {
    return <NotFound />
  }

  return (
    <section className="site-container section-padding">

      <Button
        to="/projects"
        variant="ghost"
        icon={ArrowLeft}
        className="mb-8"
      >
        Back to Projects
      </Button>

      <p className="mb-4 font-mono text-sm text-brand">
        {project.category} / CASE STUDY
      </p>

      <h1 className="max-w-4xl text-4xl leading-tight md:text-6xl">
        {project.title}
      </h1>

      <p className="mt-6 max-w-3xl text-lg text-subtle">
        {project.description}
      </p>

      <div className="my-8 flex flex-wrap gap-4">

        {project.liveUrl && (
          <Button
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            icon={ArrowUpRight}
          >
            Live Demo
          </Button>
        )}

        {project.githubUrl && (
          <Button
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            icon={FaGithub}
          >
            Source Code
          </Button>
        )}

      </div>

      <div className="grid-background mb-10 flex aspect-video items-center justify-center rounded-3xl border border-[var(--color-border)] bg-panel">

        <FolderCode
          size={80}
          className="text-brand opacity-60"
          aria-hidden="true"
        />

      </div>

      <div className="grid gap-6 md:grid-cols-3">

        <GlassCard className="md:col-span-2">

          <h2 className="mb-5 text-2xl">
            Project Overview
          </h2>

          <p className="text-subtle">
            {project.overview}
          </p>

        </GlassCard>

        <GlassCard>

          <h2 className="mb-5 text-xl">
            Project Information
          </h2>

          <p className="text-xs text-subtle">
            STATUS
          </p>

          <p className="mb-6 mt-2 text-brand">
            {project.status}
          </p>

          <p className="mb-3 text-xs text-subtle">
            TECHNOLOGIES
          </p>

          <div className="flex flex-wrap gap-2">

            {project.technologies.map((technology) => (
              <span
                key={technology}
                className="rounded-lg bg-page px-3 py-2 font-mono text-xs"
              >
                {technology}
              </span>
            ))}

          </div>

        </GlassCard>

      </div>

    </section>
  )
}

export default ProjectDetails
