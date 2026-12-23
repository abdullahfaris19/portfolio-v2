
import { useRef } from 'react'

import { useFrame } from '@react-three/fiber'

import {
  RoundedBox,
  Edges,
} from '@react-three/drei'

import {
  FaReact,
  FaJsSquare,
  FaNodeJs,
  FaGitAlt,
} from 'react-icons/fa'

import {
  Database,
  Code2,
} from 'lucide-react'

import CubeFace from './CubeFace'

const FACE_DISTANCE = 1.035

const faces = [
  {
    name: 'React',
    Icon: FaReact,
    position: [0, 0, FACE_DISTANCE],
    rotation: [0, 0, 0],
  },
  {
    name: 'JavaScript',
    Icon: FaJsSquare,
    position: [0, 0, -FACE_DISTANCE],
    rotation: [0, Math.PI, 0],
  },
  {
    name: 'Node.js',
    Icon: FaNodeJs,
    position: [FACE_DISTANCE, 0, 0],
    rotation: [0, Math.PI / 2, 0],
  },
  {
    name: 'Database',
    Icon: Database,
    position: [-FACE_DISTANCE, 0, 0],
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    name: 'Programming',
    Icon: Code2,
    position: [0, FACE_DISTANCE, 0],
    rotation: [-Math.PI / 2, 0, 0],
  },
  {
    name: 'Git',
    Icon: FaGitAlt,
    position: [0, -FACE_DISTANCE, 0],
    rotation: [Math.PI / 2, 0, 0],
  },
]

function TechnologyCube({
  paused,
  reducedMotion,
  isDark,
}) {
  const floatingRef = useRef(null)
  const elapsedRef = useRef(0)

  useFrame((_, delta) => {
    if (!floatingRef.current) return

    if (paused || reducedMotion) return

    elapsedRef.current += Math.min(
      delta,
      0.05
    )

    floatingRef.current.position.y =
      Math.sin(
        elapsedRef.current * 1.25
      ) * 0.13
  })

  return (
    <group ref={floatingRef}>

      <group rotation={[0.12, 0.2, -0.08]}>

        {/* Main cube geometry */}
        <RoundedBox
          args={[2, 2, 2]}
          radius={0.055}
          smoothness={4}
        >

          <meshPhysicalMaterial
            color={
              isDark
                ? '#164e3b'
                : '#a7f3d0'
            }
            metalness={0.35}
            roughness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.15}
            emissive={
              isDark
                ? '#047857'
                : '#10b981'
            }
            emissiveIntensity={
              isDark ? 0.22 : 0.04
            }
          />

          <Edges
            threshold={15}
            color={
              isDark
                ? '#6ee7b7'
                : '#047857'
            }
          />

        </RoundedBox>

        {/* Six programming technology faces */}
        {faces.map((face) => (

          <CubeFace
            key={face.name}
            {...face}
          />

        ))}

      </group>

    </group>
  )
}

export default TechnologyCube
