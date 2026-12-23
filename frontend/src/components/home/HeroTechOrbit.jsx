
import {
  useEffect,
  useRef,
  useState,
} from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import TechnologyIcon from '../technology/TechnologyIcon'

gsap.registerPlugin(useGSAP)

const orbitTechnologies = [
  {
    id: 'react',
    name: 'React',
    color: '#61DAFB',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    color: '#F7DF1E',
  },
  {
    id: 'node',
    name: 'Node.js',
    color: '#83CD29',
  },
  {
    id: 'gsap',
    name: 'GSAP',
    color: '#88CE02',
  },
]

function HeroTechOrbit({
  paused,
  reducedMotion,
}) {
  const orbitRef = useRef(null)
  const animationRef = useRef(null)

  const [hovered, setHovered] =
    useState(false)

  const [visible, setVisible] =
    useState(true)

  const [pageVisible, setPageVisible] =
    useState(() => !document.hidden)

  const shouldPause =
    paused ||
    reducedMotion ||
    hovered ||
    !visible ||
    !pageVisible

  useEffect(() => {
    const element = orbitRef.current

    if (
      !element ||
      !('IntersectionObserver' in window)
    ) {
      return
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          setVisible(entry.isIntersecting)
        }
      )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleVisibility = () => {
      setPageVisible(!document.hidden)
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    )

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      )
    }
  }, [])

  useGSAP(
    () => {
      if (reducedMotion) return

      const animation = gsap.to(
        '.hero-orbit-track',
        {
          rotation: 360,
          duration: 36,
          ease: 'none',
          repeat: -1,
          paused: true,
        }
      )

      const counterRotation = gsap.to(
        '.hero-orbit-badge',
        {
          rotation: -360,
          duration: 36,
          ease: 'none',
          repeat: -1,
          paused: true,
        }
      )

      animationRef.current = [
        animation,
        counterRotation,
      ]

      return () => {
        animationRef.current = null
      }
    },
    {
      scope: orbitRef,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    }
  )

  useEffect(() => {
    animationRef.current?.forEach(
      (animation) => {
        animation.paused(shouldPause)
      }
    )
  }, [shouldPause, reducedMotion])

  return (
    <div
      ref={orbitRef}
      className="hero-tech-orbit"
      aria-hidden="true"
    >

      <div className="hero-orbit-track">

        {orbitTechnologies.map(
          (technology, index) => (

            <div
              key={technology.id}
              className={`hero-orbit-position orbit-position-${index}`}
            >

              <div
                className="hero-orbit-badge"

                onPointerEnter={() =>
                  setHovered(true)
                }

                onPointerLeave={() =>
                  setHovered(false)
                }

                style={{
                  '--orbit-icon-color':
                    technology.color,
                }}
              >

                <TechnologyIcon
                  name={technology.id}
                  className="hero-orbit-icon"
                />

                <span>
                  {technology.name}
                </span>

              </div>

            </div>

          )
        )}

      </div>

    </div>
  )
}

export default HeroTechOrbit
