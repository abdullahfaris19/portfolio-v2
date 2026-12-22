
import { ArrowUpRight, FolderCode } from 'lucide-react'

import SectionHeading from '../../components/ui/SectionHeading'
import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'

import { projects } from '../../data/projects'

function Projects() {
  return (
    <section className="site-container section-padding">

      <SectionHeading
        label="02 / Portfolio"
        title="Selected"
        highlight="Projects"
        description="A collection of applications, creative websites and software development projects."
      />

      <div className="mb-8 font-mono text-sm text-subtle">
        {projects.length} PROJECTS
      </div>

      <div className="grid gap-6 md:grid-cols-2">

        {projects.map((project) => (
          <GlassCard
            key={project.id}
            className="flex flex-col"
          >

            {/* Temporary image placeholder */}
            <div className="grid-background mb-6 flex aspect-video items-center justify-center rounded-xl border border-[var(--color-border)] bg-page">

              <FolderCode
                size={56}
                className="text-brand opacity-60"
                aria-hidden="true"
              />

            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

              <span className="font-mono text-xs text-brand">
                {project.category}
              </span>

              <span className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs text-subtle">
                {project.status}
              </span>

            </div>

            <h2 className="text-2xl">
              {project.title}
            </h2>

            <p className="mt-4 flex-1 text-sm text-subtle">
              {project.description}
            </p>

            <div className="my-6 flex flex-wrap gap-2">

              {project.technologies.map((technology) => (
                <span
                  key={technology}
                  className="rounded-lg bg-page px-3 py-2 font-mono text-xs text-subtle"
                >
                  {technology}
                </span>
              ))}

            </div>

            <Button
              to={`/projects/${project.slug}`}
              variant="secondary"
              icon={ArrowUpRight}
              className="self-start"
            >
              View Case Study
            </Button>

          </GlassCard>
        ))}

      </div>

    </section>
  )
}

export default Projects
