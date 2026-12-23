
import { useRef } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import HeroBackground from './HeroBackground'
import HeroContent from './HeroContent'
import HeroVisual from './HeroVisual'
import ScrollIndicator from './ScrollIndicator'

gsap.registerPlugin(useGSAP)

function Hero() {
  const heroRef = useRef(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const timeline = gsap.timeline({
            defaults: {
              ease: 'power3.out',
            },
          })

          // Opportunity indicator and introduction
          timeline.from(
            '.hero-availability, .hero-eyebrow',
            {
              y: 20,
              opacity: 0,
              duration: 0.6,
              stagger: 0.12,
            }
          )

          // Cinematic heading reveal
          timeline.from(
            '.hero-title-line',
            {
              yPercent: 110,
              duration: 0.95,
              stagger: 0.12,
              ease: 'power4.out',
            },
            '-=0.3'
          )

          // Description and buttons
          timeline.from(
            '.hero-description, .hero-actions, .hero-socials',
            {
              y: 24,
              opacity: 0,
              duration: 0.7,
              stagger: 0.12,
            },
            '-=0.5'
          )

          // Interactive visual
          timeline.from(
            '.hero-visual',
            {
              scale: 0.88,
              opacity: 0,
              duration: 1.2,
              ease: 'power3.out',
            },
            0.35
          )

          // Scroll indicator
          timeline.from(
            '.hero-scroll-indicator',
            {
              y: 12,
              opacity: 0,
              duration: 0.6,
            },
            '-=0.3'
          )
        }
      )

      return () => media.revert()
    },
    {
      scope: heroRef,
    }
  )

  return (
    <section
      ref={heroRef}
      className="portfolio-hero"
      aria-label="Introduction"
    >

      <HeroBackground />

      <div className="site-container hero-container">

        <div className="hero-layout">

          <HeroContent />

          <HeroVisual />

        </div>

        <ScrollIndicator />

      </div>

    </section>
  )
}

export default Hero
