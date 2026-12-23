
import {
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Mail,
} from 'lucide-react'

import { FaGithub, FaLinkedin } from 'react-icons/fa'

import SectionHeading from '../../components/ui/SectionHeading'
import GlassCard from '../../components/ui/GlassCard'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'

function About() {
  return (
    <section className="site-container section-padding">

      <SectionHeading
        label="03 / About Me"
        title="Beyond the"
        highlight="Code"
        description="A developer, undergraduate and continuous learner passionate about technology."
      />

      <div className="grid gap-6 md:grid-cols-3">

        <GlassCard className="md:col-span-2">

          <StatusBadge>
            Open to opportunities
          </StatusBadge>

          <h2 className="mt-6 text-3xl">
            Mohammadu Faris Abdulla
          </h2>

          <p className="mt-4 text-brand">
            Aspiring Software Engineer
          </p>

          <p className="mt-5 text-subtle">
            I am an undergraduate studying Management
            and Information Technology at South Eastern
            University of Sri Lanka.
          </p>

          <p className="mt-4 text-subtle">
            My interests include full-stack development,
            creative frontend experiences, database
            management and building practical software
            solutions.
          </p>

        </GlassCard>

        <GlassCard className="flex min-h-64 flex-col items-center justify-center text-center">

          <div className="flex size-28 items-center justify-center rounded-full border border-brand bg-[var(--color-glow)] font-display text-4xl font-bold text-brand">
            AF
          </div>

          <p className="mt-5 font-semibold">
            Abdullah Faris
          </p>

          <p className="mt-2 text-sm text-subtle">
            Sri Lanka
          </p>

        </GlassCard>

        <GlassCard>

          <GraduationCap
            size={30}
            className="mb-5 text-brand"
          />

          <h2 className="text-xl">Education</h2>

          <p className="mt-4 text-sm text-subtle">
            BSc in Management and Information Technology
          </p>

          <p className="mt-3 text-sm text-subtle">
            South Eastern University of Sri Lanka
          </p>

        </GlassCard>

        <GlassCard>

          <BriefcaseBusiness
            size={30}
            className="mb-5 text-brand"
          />

          <h2 className="text-xl">Experience</h2>

          <p className="mt-4 text-sm text-subtle">
            Full-Stack Web Development Internship
          </p>

          <p className="mt-3 text-sm text-subtle">
            Big Brains
          </p>

        </GlassCard>

        <GlassCard>

          <Code2
            size={30}
            className="mb-5 text-brand"
          />

          <h2 className="text-xl">Interests</h2>

          <p className="mt-4 text-sm text-subtle">
            React, full-stack development, creative
            animations and software engineering.
          </p>

        </GlassCard>

      </div>

      {/* Contact section */}
<div
  id="contact"
  className="mt-20"
>

        <SectionHeading
          label="04 / Contact"
          title="Let's Work"
          highlight="Together"
          description="Interested in collaborating, internship opportunities or web development projects?"
        />

        <GlassCard>

          <Mail
            size={32}
            className="mb-5 text-brand"
          />

          <h2 className="text-2xl">
            Get in Touch
          </h2>

          <p className="mt-4 text-subtle">
            Connect with me through LinkedIn or
            explore my work on GitHub.
          </p>

          <div className="mt-7 flex flex-wrap gap-4">

            <Button
              href="https://www.linkedin.com/in/abdullah-faris-ab3553338"
              target="_blank"
              rel="noopener noreferrer"
              icon={FaLinkedin}
            >
              LinkedIn
            </Button>

            <Button
              href="https://github.com/abdullahfaris19"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              icon={FaGithub}
            >
              GitHub
            </Button>

          </div>

        </GlassCard>

      </div>

    </section>
  )
}

export default About
