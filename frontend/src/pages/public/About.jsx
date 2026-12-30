import {
  useMemo,
  useRef,
} from 'react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import {
  ScrollTrigger,
} from 'gsap/ScrollTrigger'

import AboutHero from '../../components/about/AboutHero'

import AboutBiography from '../../components/about/AboutBiography'

import StrengthsGrid from '../../components/about/StrengthsGrid'

import EducationTimeline from '../../components/about/EducationTimeline'

import ExperienceTimeline from '../../components/experience/ExperienceTimeline'

import ProfessionalProfile from '../../components/profile/ProfessionalProfile'

import Qualifications from '../../components/about/Qualifications'

import CareerGoals from '../../components/about/CareerGoals'

import ContactSection from '../../components/contact/ContactSection'

import usePublicContent from '../../hooks/usePublicContent'

import {
  USE_API_EDUCATIONS,
} from '../../config/educationContent'

import {
  adaptEducationContent,
} from '../../utils/educationAdapter'

gsap.registerPlugin(
  ScrollTrigger,
  useGSAP
)

// ======================================
// SHARED ABOUT PAGE PRESENTATION
// ======================================

function AboutPage({

  educationContent = null,

}) {

  const pageRef =
    useRef(null)

  useGSAP(() => {

    const media =
      gsap.matchMedia()

    media.add(

      '(prefers-reduced-motion: no-preference)',

      () => {

        // ====================================
        // EXISTING HERO ANIMATION
        // ====================================

        const heroTimeline =
          gsap.timeline({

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

        // ====================================
        // SHARED ABOUT PAGE SCROLL REVEAL
        // ====================================

        const revealElements =
          pageRef.current.querySelectorAll(

            '.about-reveal:not(.experience-card-wrapper):not(.education-content-reveal)'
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

        // Education and experience components
        // now manage their own timeline and
        // asynchronous card animations.

        ScrollTrigger.refresh()

      }
    )

    return () => media.revert()

  }, {

    scope: pageRef,
  })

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

        <EducationTimeline

          content={educationContent}
        />

        <ExperienceTimeline />

        <Qualifications

          content={educationContent}
        />

        <CareerGoals />

        <ProfessionalProfile />

        <ContactSection />

      </div>

    </div>
  )
}

// ======================================
// DYNAMIC EDUCATION ABOUT PAGE
// ======================================

function ApiEducationAboutPage() {

  const {

    data,

    loading,

    error,

    reload,

  } = usePublicContent(
    'educationCatalog'
  )

  const educationContent = useMemo(

    () => adaptEducationContent(
      data?.items
    ),

    [data]
  )

  return (
    <AboutPage

      educationContent={{

        ...educationContent,

        loading,

        error,

        reload,
      }}
    />
  )
}

// ======================================
// SOURCE SWITCH
// ======================================

function About() {

  return USE_API_EDUCATIONS

    ? <ApiEducationAboutPage />

    : <AboutPage />
}

export default About