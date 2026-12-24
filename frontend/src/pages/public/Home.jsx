
import {
  Code2,
  Database,
  Layers3,
} from 'lucide-react'

import Hero from '../../components/home/Hero'

import TechnologyStack from '../../components/technology/TechnologyStack'

import GlassCard from '../../components/ui/GlassCard'
import SectionHeading from '../../components/ui/SectionHeading'
import BackendStatus from '../../components/ui/BackendStatus'
import FeaturedProjects from '../../components/projects/FeaturedProjects'

const skills = [
  {
    title: 'Frontend Development',
    description:
      'Building responsive and interactive web experiences with modern frontend technologies.',
    technologies:
      'React · JavaScript · Tailwind CSS',
    icon: Code2,
  },
  {
    title: 'Backend Development',
    description:
      'Developing APIs, databases and reliable server-side application logic.',
    technologies:
      'Node.js · Express · PHP · MySQL',
    icon: Database,
  },
  {
    title: 'Creative Development',
    description:
      'Combining modern design, animations and technology to create engaging digital experiences.',
    technologies:
      'GSAP · Three.js · UI/UX',
    icon: Layers3,
  },
]

function Home() {
  return (
    <>

      {/* Existing premium animated hero */}
      <Hero />

      {/* Existing expertise section */}
      <section
        id="expertise"
        tabIndex={-1}
        className="site-container section-padding"
      >

        <SectionHeading
          label="01 / Expertise"
          title="What I"
          highlight="Build"
          description="Combining technical knowledge and creative thinking to develop modern digital solutions."
        />

        <div className="grid gap-6 md:grid-cols-3">

          {skills.map((skill) => {
            const Icon = skill.icon

            return (
              <GlassCard key={skill.title}>

                <div className="mb-6 inline-flex rounded-xl bg-[var(--color-glow)] p-4 text-brand">

                  <Icon
                    size={28}
                    aria-hidden="true"
                  />

                </div>

                <h3 className="mb-3 text-xl">
                  {skill.title}
                </h3>

                <p className="mb-5 text-sm text-subtle">
                  {skill.description}
                </p>

                <p className="font-mono text-xs text-brand">
                  {skill.technologies}
                </p>

              </GlassCard>
            )
          })}

        </div>

      </section>

      {/* New animated technology stack */}
      <TechnologyStack />

      <FeaturedProjects />

      {/* Existing development backend status */}
      {import.meta.env.DEV && (

        <section className="site-container pb-16">

          <BackendStatus />

        </section>

      )}

    </>
  )
}

export default Home
