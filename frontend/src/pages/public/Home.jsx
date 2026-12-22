
import {
  ArrowRight,
  Code2,
  Database,
  Layers3,
} from 'lucide-react'

import { FaGithub } from 'react-icons/fa'

import Button from '../../components/ui/Button'
import GlassCard from '../../components/ui/GlassCard'
import SectionHeading from '../../components/ui/SectionHeading'
import StatusBadge from '../../components/ui/StatusBadge'
import BackendStatus from '../../components/ui/BackendStatus'

const skills = [
  {
    title: 'Frontend Development',
    description:
      'Building responsive and interactive web experiences.',
    technology: 'React · JavaScript · Tailwind CSS',
    icon: Code2,
  },
  {
    title: 'Backend Development',
    description:
      'Developing APIs, databases and application logic.',
    technology: 'Node.js · Express · PHP · MySQL',
    icon: Database,
  },
  {
    title: 'Creative Development',
    description:
      'Combining modern design with interactive animations.',
    technology: 'GSAP · Three.js · UI/UX',
    icon: Layers3,
  },
]

function Home() {
  return (
    <>

      {/* Temporary hero */}
      <section className="relative isolate overflow-hidden">

        <div
          aria-hidden="true"
          className="grid-background absolute inset-0 -z-10"
        />

        <div
          aria-hidden="true"
          className="glow-background absolute inset-0 -z-10"
        />

        <div className="site-container py-24 text-center md:py-36">

          <StatusBadge>
            Open to internships & opportunities
          </StatusBadge>

          <p className="mt-8 font-mono text-sm text-brand">
            HELLO, I'M ABDULLAH FARIS
          </p>

          <h1 className="mx-auto mt-5 max-w-5xl text-5xl leading-tight md:text-7xl lg:text-8xl">
            Code. Create.
            <span className="gradient-text block">
              Innovate.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-subtle md:text-lg">
            An aspiring software engineer passionate
            about creating modern web applications,
            meaningful digital experiences and
            innovative technology solutions.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">

            <Button to="/projects" icon={ArrowRight}>
              Explore Projects
            </Button>

            <Button
              href="https://github.com/abdullahfaris19"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              icon={FaGithub}
            >
              GitHub Profile
            </Button>

          </div>

        </div>

      </section>

      {/* Skills preview */}
      <section className="site-container section-padding">

        <SectionHeading
          label="01 / Expertise"
          title="What I"
          highlight="Build"
          description="Combining technical knowledge and creative thinking to develop modern applications."
        />

        <div className="grid gap-5 md:grid-cols-3">

          {skills.map((skill) => {
            const Icon = skill.icon

            return (
              <GlassCard key={skill.title}>

                <Icon
                  size={32}
                  className="mb-6 text-brand"
                  aria-hidden="true"
                />

                <h2 className="text-xl">
                  {skill.title}
                </h2>

                <p className="mt-3 text-sm text-subtle">
                  {skill.description}
                </p>

                <p className="mt-5 font-mono text-xs text-brand">
                  {skill.technology}
                </p>

              </GlassCard>
            )
          })}

        </div>

      </section>

      {/* Temporary development status */}
      <section className="site-container pb-16">

        {import.meta.env.DEV && <BackendStatus />}

      </section>

    </>
  )
}

export default Home
