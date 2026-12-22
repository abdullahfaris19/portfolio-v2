import {
  ArrowUpRight,
  Code2,
  Layers3,
  Database,
  Sparkles,
  ArrowRight,
} from 'lucide-react'

import { FaGithub } from 'react-icons/fa'

import Button from '../../components/ui/Button'
import GlassCard from '../../components/ui/GlassCard'
import SectionHeading from '../../components/ui/SectionHeading'
import StatusBadge from '../../components/ui/StatusBadge'
import BackendStatus from '../../components/ui/BackendStatus'
const skills = [
  {
    icon: Code2,
    title: 'Web Development',
    description:
      'Building modern and responsive web applications.',
    technologies: 'React · JavaScript · Tailwind CSS',
  },
  {
    icon: Database,
    title: 'Backend Development',
    description:
      'Developing structured logic and database-driven systems.',
    technologies: 'PHP · MySQL · Java · Python',
  },
  {
    icon: Layers3,
    title: 'Creative Development',
    description:
      'Creating interactive interfaces and engaging experiences.',
    technologies: 'GSAP · Three.js · UI/UX',
  },
]

function DesignPreview() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-page">

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="grid-background pointer-events-none absolute inset-0"
      />

      <div
        aria-hidden="true"
        className="glow-background pointer-events-none absolute left-1/2 top-0 h-[600px] w-full -translate-x-1/2"
      />

      <div className="site-container relative z-10">

        {/* Temporary brand header */}
        <header className="flex items-center justify-between border-b border-[var(--color-border)] py-6">

          <div className="font-display text-xl font-bold">
            FARIS<span className="text-brand">.DEV</span>
          </div>

          <span className="font-mono text-xs text-subtle">
            V2.0 / DESIGN SYSTEM
          </span>

        </header>

        {/* Typography and button preview */}
        <section className="section-padding text-center">

          <StatusBadge>
            Open to internships & opportunities
          </StatusBadge>

          <p className="mb-5 mt-8 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
            Mohammadu Faris Abdulla
          </p>

          <h1 className="text-5xl leading-[1.05] sm:text-6xl md:text-8xl">
            Code. Create.

            <span className="gradient-text block">
              Innovate.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base text-subtle md:text-lg">
            Aspiring Software Engineer and Full-Stack Developer.
            Building practical software solutions and modern
            digital experiences.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">

            <Button
              href="#skills"
              icon={ArrowUpRight}
            >
              Explore Skills
            </Button>

            <Button
  variant="secondary"
  href="https://github.com/abdullahfaris19"
  target="_blank"
  rel="noopener noreferrer"
  icon={FaGithub}
>
  View GitHub
</Button>
             

          </div>

        </section>

        {/* Glass card preview */}
        <section id="skills" className="pb-24">

          <SectionHeading
            label="01 / Technical expertise"
            title="Building with"
            highlight="purpose."
            description="Combining technical knowledge, creative thinking and modern development tools."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

            {skills.map((skill) => {
              const Icon = skill.icon

              return (
                <GlassCard key={skill.title}>

                  <div className="mb-6 inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-glow)] p-3 text-brand">
                    <Icon size={26} aria-hidden="true" />
                  </div>

                  <h3 className="mb-3 text-2xl">
                    {skill.title}
                  </h3>

                  <p className="mb-6 text-sm text-subtle">
                    {skill.description}
                  </p>

                  <p className="font-mono text-xs text-brand">
                    {skill.technologies}
                  </p>

                </GlassCard>
              )
            })}

          </div>

          {/* Wide Bento card */}
          <GlassCard className="mt-5 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">

            <div>
              <div className="mb-3 flex items-center gap-2 text-brand">
                <Sparkles size={18} aria-hidden="true" />

                <span className="font-mono text-xs">
                  CONTINUOUS LEARNING
                </span>
              </div>

              <h3 className="text-2xl md:text-3xl">
                Always learning. Always building.
              </h3>

              <p className="mt-3 text-sm text-subtle">
                Exploring modern technologies and turning
                knowledge into practical projects.
              </p>
            </div>

            <Button
              variant="secondary"
              href="https://github.com/abdullahfaris19"
              target="_blank"
              rel="noopener noreferrer"
              icon={ArrowRight}
            >
              Explore my work
            </Button>

          </GlassCard>

        </section>


{/* Backend connection test */}
<section className="pb-12">
  <BackendStatus />
</section>

        {/* Temporary footer */}
        <footer className="border-t border-[var(--color-border)] py-8 text-center">

          <p className="font-mono text-xs text-subtle">
            Designed & developed by Mohammadu Faris Abdulla
          </p>

          <p className="mt-2 text-xs text-brand">
            Portfolio V2.0 — In Development
          </p>

        </footer>

      </div>
    </main>
  )
}

export default DesignPreview
