
import { useRef } from 'react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

import AboutHero from '../../components/about/AboutHero'

import AboutBiography from '../../components/about/AboutBiography'

import StrengthsGrid from '../../components/about/StrengthsGrid'

import EducationTimeline from '../../components/about/EducationTimeline'
import ExperienceTimeline from '../../components/experience/ExperienceTimeline'
import ProfessionalProfile from '../../components/profile/ProfessionalProfile'

import Qualifications from '../../components/about/Qualifications'

import CareerGoals from '../../components/about/CareerGoals'

import ContactSection from '../../components/contact/ContactSection'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function About() {
  const pageRef = useRef(null)

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {

        // Hero entrance animation

        const heroTimeline = gsap.timeline({
          defaults: {
            ease: 'power3.out',
          },
        })

        heroTimeline

          .fromTo(
            '.about-title-line',
            {
              yPercent: 110,
            },
            {
              yPercent: 0,
              duration: 0.9,
              stagger: 0.12,
              clearProps: 'transform',
            }
          )

          .fromTo(
            '.about-hero-reveal',
            {
              y: 30,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.1,
              clearProps: 'transform,opacity',
            },
            '-=0.6'
          )

        // Scroll reveal animations

        const revealElements =
          pageRef.current.querySelectorAll(
            '.about-reveal'
          )

        revealElements.forEach((element) => {
          gsap.fromTo(
            element,
            {
              y: 30,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power3.out',
              clearProps: 'transform,opacity',

              scrollTrigger: {
                trigger: element,
                start: 'top 92%',
                once: true,
              },
            }
          )
        })

        // Education timeline animation

        const timeline =
          pageRef.current.querySelector(
            '.about-education-timeline'
          )

        const timelineFill =
          pageRef.current.querySelector(
            '.about-timeline-fill'
          )

        if (timeline && timelineFill) {
          gsap.fromTo(
            timelineFill,
            {
              scaleY: 0,
            },
            {
              scaleY: 1,
              ease: 'none',

              scrollTrigger: {
                trigger: timeline,
                start: 'top 75%',
                end: 'bottom 65%',
                scrub: 0.6,
              },
            }
          )
        }



// Lesson 14 - Professional experience timeline

const experienceTimeline =
  pageRef.current.querySelector(
    '.experience-timeline'
  )

const experienceTimelineFill =
  pageRef.current.querySelector(
    '.experience-timeline-fill'
  )

if (
  experienceTimeline &&
  experienceTimelineFill
) {
  gsap.fromTo(
    experienceTimelineFill,
    {
      scaleY: 0,
    },
    {
      scaleY: 1,

      ease: 'none',

      scrollTrigger: {
        trigger: experienceTimeline,

        start: 'top 80%',

        end: 'bottom 65%',

        scrub: 0.6,

        invalidateOnRefresh: true,
      },
    }
  )
}


        ScrollTrigger.refresh()
      }
    )

    return () => media.revert()
  }, { scope: pageRef })

  return (
    <div
      ref={pageRef}
      className="about-page"
    >

      <div
        className="about-page-background"
        aria-hidden="true"
      />

      <div className="site-container about-page-container">

        <AboutHero />

        <AboutBiography />

<StrengthsGrid />

<EducationTimeline />

<ExperienceTimeline />

<Qualifications />

<CareerGoals />

<ProfessionalProfile />

<ContactSection />
      </div>

    </div>
  )
}

export default About
