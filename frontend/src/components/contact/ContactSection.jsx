import { useRef } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import ContactForm from './ContactForm'
import ContactInformation from './ContactInformation'

gsap.registerPlugin(ScrollTrigger)

export default function ContactSection() {
  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          gsap.utils
            .toArray('.contact-reveal')
            .forEach((element) => {
              gsap.fromTo(
                element,
                {
                  y: 35,
                  opacity: 0,
                },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.75,
                  ease: 'power3.out',

                  scrollTrigger: {
                    trigger: element,
                    start: 'top 92%',
                    once: true,
                  },
                }
              )
            })
        }
      )

      return () => media.revert()
    },
    {
      scope: sectionRef,
    }
  )

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="about-section contact-section"
      tabIndex={-1}
      aria-labelledby="contact-heading"
    >
      <div className="about-section-heading contact-reveal">
        <div className="about-eyebrow">
          <span />

          09 — GET IN TOUCH
        </div>

        <h2 id="contact-heading">
          Let's build something{' '}
          <span>great.</span>
        </h2>

        <p>
          Have a project, internship opportunity or
          collaboration in mind? I would love to
          hear from you.
        </p>
      </div>

      <div className="contact-layout">
        <ContactForm />

        <ContactInformation />
      </div>
    </section>
  )
}