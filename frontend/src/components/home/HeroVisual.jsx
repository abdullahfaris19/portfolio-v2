
import {
  useRef,
  useState,
} from 'react'

import {
  FaReact,
  FaJsSquare,
  FaNodeJs,
} from 'react-icons/fa'

import {
  Zap,
  Pause,
  Play,
} from 'lucide-react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import TechCube from './TechCube'

gsap.registerPlugin(useGSAP)

const technologies = [
  {
    name: 'React',
    Icon: FaReact,
    position: 'react',
  },
  {
    name: 'JavaScript',
    Icon: FaJsSquare,
    position: 'javascript',
  },
  {
    name: 'Node.js',
    Icon: FaNodeJs,
    position: 'node',
  },
  {
    name: 'GSAP',
    Icon: Zap,
    position: 'gsap',
  },
]

function HeroVisual() {
  const visualRef = useRef(null)
  const sceneRef = useRef(null)

  const tiltRef = useRef(null)

  const [paused, setPaused] = useState(false)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference) and (pointer: fine)',
        () => {
          const scene = sceneRef.current

          if (!scene) return

          tiltRef.current = {
            x: gsap.quickTo(
              scene,
              'rotationX',
              {
                duration: 0.7,
                ease: 'power3.out',
              }
            ),

            y: gsap.quickTo(
              scene,
              'rotationY',
              {
                duration: 0.7,
                ease: 'power3.out',
              }
            ),
          }

          return () => {
            tiltRef.current = null
          }
        }
      )

      return () => media.revert()
    },
    {
      scope: visualRef,
    }
  )

  const handlePointerMove = (event) => {
    if (
      paused ||
      !tiltRef.current ||
      event.pointerType === 'touch'
    ) {
      return
    }

    const bounds =
      visualRef.current.getBoundingClientRect()

    const x =
      (event.clientX - bounds.left) /
      bounds.width - 0.5

    const y =
      (event.clientY - bounds.top) /
      bounds.height - 0.5

    tiltRef.current.x(-y * 16)
    tiltRef.current.y(x * 16)
  }

  const resetTilt = () => {
    tiltRef.current?.x(0)
    tiltRef.current?.y(0)
  }

  const toggleAnimation = () => {
    resetTilt()

    setPaused((previous) => !previous)
  }

  return (
    <div
      ref={visualRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={`hero-visual ${
        paused ? 'is-paused' : ''
      }`}
    >

      <div
        ref={sceneRef}
        className="hero-scene"
        aria-hidden="true"
      >

        {/* Emerald lighting */}
        <div className="hero-visual-glow" />

        {/* Decorative orbital rings */}
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-orbit orbit-three" />

        {/* Rotating technology cube */}
        <TechCube />

        {/* Floating technology badges */}
        {technologies.map(
          ({ name, Icon, position }) => (

            <div
              key={name}
              className={`hero-tech-chip tech-chip-${position}`}
            >

              <Icon className="tech-chip-icon" />

              <span>{name}</span>

            </div>

          )
        )}

        {/* Decorative particles */}
        <span className="hero-particle particle-one" />
        <span className="hero-particle particle-two" />
        <span className="hero-particle particle-three" />

      </div>

      {/* Animation control */}
      <button
        type="button"
        onClick={toggleAnimation}
        aria-label={
          paused
            ? 'Resume hero animation'
            : 'Pause hero animation'
        }
        title={
          paused
            ? 'Resume animation'
            : 'Pause animation'
        }
        className="hero-animation-control"
      >

        {paused ? (
          <Play size={16} aria-hidden="true" />
        ) : (
          <Pause size={16} aria-hidden="true" />
        )}

      </button>

      <span className="hero-visual-caption">
        Creative development / 01
      </span>

    </div>
  )
}

export default HeroVisual
