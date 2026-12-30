import { useRef } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import TechnologyIcon from './TechnologyIcon'

gsap.registerPlugin(useGSAP)

function TechnologyCard({
  technology,
  categoryLabel,
}) {
  const cardRef = useRef(null)

  const iconRef = useRef(null)

  const motionRef = useRef(null)

  // ====================================
  // INTERACTIVE ICON ANIMATION
  // ====================================

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',

        () => {
          motionRef.current = {

            x: gsap.quickTo(
              iconRef.current,
              'x',
              {
                duration: 0.5,
                ease: 'power3.out',
              }
            ),

            y: gsap.quickTo(
              iconRef.current,
              'y',
              {
                duration: 0.5,
                ease: 'power3.out',
              }
            ),

            rotation: gsap.quickTo(
              iconRef.current,
              'rotation',
              {
                duration: 0.5,
                ease: 'power3.out',
              }
            ),
          }

          return () => {
            motionRef.current = null
          }
        }
      )

      return () => media.revert()
    },

    {
      scope: cardRef,
    }
  )

  // ====================================
  // POINTER MOVEMENT
  // ====================================

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') {
      return
    }

    const card = cardRef.current

    if (!card) return

    const bounds =
      card.getBoundingClientRect()

    const x =
      event.clientX - bounds.left

    const y =
      event.clientY - bounds.top

    card.style.setProperty(
      '--spotlight-x',
      `${x}px`
    )

    card.style.setProperty(
      '--spotlight-y',
      `${y}px`
    )

    if (!motionRef.current) return

    const normalizedX =
      x / bounds.width - 0.5

    const normalizedY =
      y / bounds.height - 0.5

    motionRef.current.x(
      normalizedX * 18
    )

    motionRef.current.y(
      normalizedY * 18
    )

    motionRef.current.rotation(
      normalizedX * 12
    )
  }

  // ====================================
  // RESET ANIMATION
  // ====================================

  const handlePointerLeave = () => {
    motionRef.current?.x(0)

    motionRef.current?.y(0)

    motionRef.current?.rotation(0)
  }

  return (
    <article

      ref={cardRef}

      className="technology-card"

      onPointerMove={handlePointerMove}

      onPointerLeave={handlePointerLeave}

      style={{
        '--technology-color':
          technology.color,
      }}
    >

      <div
        className="technology-spotlight"
        aria-hidden="true"
      />

      <div className="technology-card-content">

        {/* Technology icon */}

        <div className="technology-icon-container">

          <div
            ref={iconRef}
            className="technology-icon-motion"
          >

            <TechnologyIcon
              name={technology.icon}
              iconUrl={technology.iconUrl}
              className="technology-brand-icon"
            />

          </div>

        </div>

        {/* Technology name */}

        <h3 className="technology-name">
          {technology.name}
        </h3>

        {/* Category */}

        <span className="technology-category">
          {categoryLabel}
        </span>

        {/* Dynamic skill details */}

        {technology.source === 'api' && (
          <div className="technology-skill-details">

            {technology.level && (
              <span className="technology-skill-level">
                {technology.level}
              </span>
            )}

            {technology.featured && (
              <span className="technology-skill-featured">
                Featured
              </span>
            )}

          </div>
        )}

      </div>

    </article>
  )
}

export default TechnologyCard