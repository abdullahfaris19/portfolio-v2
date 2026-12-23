
import { Canvas } from '@react-three/fiber'

import { OrbitControls } from '@react-three/drei'

import TechnologyCube from './TechnologyCube'
import SceneLighting from './SceneLighting'

function TechnologyScene({
  paused,
  reducedMotion,
  isDark,
}) {
  const automaticMotion =
    !paused && !reducedMotion

  return (
    <Canvas
      className="technology-canvas"

      camera={{
        position: [4.5, 3, 6],
        fov: 38,
        near: 0.1,
        far: 100,
      }}

      dpr={[1, 1.5]}

      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      }}

      frameloop={
        automaticMotion
          ? 'always'
          : 'demand'
      }
    >

      <SceneLighting isDark={isDark} />

      <TechnologyCube
        paused={paused}
        reducedMotion={reducedMotion}
        isDark={isDark}
      />

      <OrbitControls
        makeDefault

        enablePan={false}
        enableZoom={false}
        enableRotate={true}

        enableDamping={!reducedMotion}
        dampingFactor={0.07}

        rotateSpeed={0.65}

        autoRotate={automaticMotion}
        autoRotateSpeed={1.8}

        minPolarAngle={0.2}
        maxPolarAngle={Math.PI - 0.2}
      />

    </Canvas>
  )
}

export default TechnologyScene
