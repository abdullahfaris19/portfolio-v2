
import { useRef } from 'react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

import ResumeCard from './ResumeCard'

import SocialLinks from './SocialLinks'

gsap.registerPlugin(useGSAP, ScrollTrigger)

function ProfessionalProfile() {
  const sectionRef = useRef(null)

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {

        gsap.fromTo(
          '.resume-paper-front',
          {
            y: 28,
            rotation: -12,
            opacity: 0,
          },
          {
            y: 0,
            rotation: -7,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',

            scrollTrigger: {
              trigger: '.resume-illustration',
              start: 'top 85%',
              once: true,
            },
          }
        )

        gsap.fromTo(
          '.resume-paper-back',
          {
            y: 22,
            rotation: 12,
            opacity: 0,
          },
          {
            y: 0,
            rotation: 7,
            opacity: 1,
            duration: 0.9,
            delay: 0.12,
            ease: 'power3.out',

            scrollTrigger: {
              trigger: '.resume-illustration',
              start: 'top 85%',
              once: true,
            },
          }
        )

        gsap.fromTo(
          '.resume-floating-icon, .resume-floating-label',
          {
            opacity: 0,
            scale: 0.7,
            y: 12,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: 'back.out(1.5)',

            scrollTrigger: {
              trigger: '.resume-illustration',
              start: 'top 85%',
              once: true,
            },
          }
        )

        const cards = gsap.utils.toArray(
          '.social-link-card',
          sectionRef.current
        )

        cards.forEach((card) => {
          gsap.fromTo(
            card,
            {
              opacity: 0,
              y: 28,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: 'power3.out',

              clearProps: 'transform,opacity',

              scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                once: true,
              },
            }
          )
        })

      }
    )

    return () => media.revert()

  }, {
    scope: sectionRef,
  })

  return (
    <section
      ref={sectionRef}
      id="professional-profile"
      className="about-section professional-profile"
      aria-labelledby="professional-profile-title"
      tabIndex={-1}
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">

          <span />

          08 / Professional profile

        </p>

        <h2 id="professional-profile-title">
          Beyond the <span>portfolio.</span>
        </h2>

        <p>
          Explore my resume, discover my work
          and connect with me professionally.
        </p>

      </div>

      <ResumeCard />

      <SocialLinks />

    </section>
  )
}

export default ProfessionalProfile
