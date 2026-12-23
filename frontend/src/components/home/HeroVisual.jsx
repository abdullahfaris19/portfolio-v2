
import { useState } from 'react'

import {
  FaReact,
  FaJsSquare,
  FaNodeJs,
} from 'react-icons/fa'

import {
  Zap,
  Pause,
  Play,
  MousePointer2,
} from 'lucide-react'

import InteractiveScene from '../three/InteractiveScene'

import useReducedMotion from '../../hooks/useReducedMotion'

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
  const [paused, setPaused] =
    useState(false)

  const reducedMotion =
    useReducedMotion()

  return (
    <div
      className={`hero-visual ${
        paused ? 'is-paused' : ''
      }`}
    >

      <div className="hero-scene">

        {/* Existing emerald lighting */}
        <div className="hero-visual-glow" />

        {/* Existing orbital rings */}
        <div className="hero-orbit orbit-one" />

        <div className="hero-orbit orbit-two" />

        <div className="hero-orbit orbit-three" />

        {/* New real 3D scene */}
        <InteractiveScene
          paused={paused}
          reducedMotion={reducedMotion}
        />

        {/* Preserve existing technology badges */}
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

        {/* Existing particles */}
        <span className="hero-particle particle-one" />

        <span className="hero-particle particle-two" />

        <span className="hero-particle particle-three" />

      </div>

      {/* Interaction controls */}
      <div className="three-scene-controls">

        {!reducedMotion && (

          <button
            type="button"
            onClick={() =>
              setPaused(
                (previous) => !previous
              )
            }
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
              <Play
                size={16}
                aria-hidden="true"
              />
            ) : (
              <Pause
                size={16}
                aria-hidden="true"
              />
            )}

          </button>

        )}

        <span className="three-interaction-hint">

          <MousePointer2
            size={13}
            aria-hidden="true"
          />

          Drag to rotate 3D model

        </span>

      </div>

      <span className="hero-visual-caption">
        Creative development / 01
      </span>

    </div>
  )
}

export default HeroVisual
