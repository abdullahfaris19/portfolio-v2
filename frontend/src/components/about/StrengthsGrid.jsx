
import { useRef } from 'react'

import {
  Code2,
  Palette,
  BookOpen,
  Lightbulb,
  ArrowUpRight,
} from 'lucide-react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import { strengths } from '../../data/profile'

const iconMap = {
  code: Code2,
  palette: Palette,
  book: BookOpen,
  lightbulb: Lightbulb,
}

function StrengthCard({ strength }) {
  const cardRef = useRef(null)
  const iconRef = useRef(null)
  const motionRef = useRef(null)

  const Icon = iconMap[strength.icon] || Code2

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
      () => {
        motionRef.current = {
          x: gsap.quickTo(iconRef.current, 'x', {
            duration: 0.5,
            ease: 'power3.out',
          }),

          y: gsap.quickTo(iconRef.current, 'y', {
            duration: 0.5,
            ease: 'power3.out',
          }),
        }

        return () => {
          motionRef.current = null
        }
      }
    )

    return () => media.revert()
  }, { scope: cardRef })

  const handlePointerMove = (event) => {
    if (!motionRef.current) return

    if (event.pointerType === 'touch') return

    const rect =
      cardRef.current.getBoundingClientRect()

    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    cardRef.current.style.setProperty(
      '--about-pointer-x',
      `${x}px`
    )

    cardRef.current.style.setProperty(
      '--about-pointer-y',
      `${y}px`
    )

    motionRef.current.x(
      (x / rect.width - 0.5) * 14
    )

    motionRef.current.y(
      (y / rect.height - 0.5) * 14
    )
  }

  const handlePointerLeave = () => {
    motionRef.current?.x(0)
    motionRef.current?.y(0)
  }

  return (
    <article
      ref={cardRef}
      className="about-panel about-strength-card about-reveal"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >

      <div
        className="about-card-spotlight"
        aria-hidden="true"
      />

      <div className="about-strength-top">

        <div
          ref={iconRef}
          className="about-icon-box"
        >
          <Icon size={28} aria-hidden="true" />
        </div>

        <span>{strength.number}</span>

      </div>

      <h3>{strength.title}</h3>

      <p>{strength.description}</p>

      <ul
        className="about-tags"
        aria-label="Areas of interest"
      >
        {strength.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>

      <ArrowUpRight
        className="about-strength-arrow"
        size={20}
        aria-hidden="true"
      />

    </article>
  )
}

function StrengthsGrid() {
  return (
    <section
      className="about-section"
      aria-labelledby="strengths-title"
    >

      <div className="about-section-heading about-reveal">

        <p className="about-eyebrow">
          <span />
          03 / What drives me
        </p>

        <h2 id="strengths-title">
          More than just <span>code.</span>
        </h2>

        <p>
          The principles that guide my approach
          to technology and development.
        </p>

      </div>

      <div className="about-strength-grid">

        {strengths.map((strength) => (
          <StrengthCard
            key={strength.id}
            strength={strength}
          />
        ))}

      </div>

    </section>
  )
}

export default StrengthsGrid
