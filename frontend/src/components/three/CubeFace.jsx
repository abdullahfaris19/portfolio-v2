
import { Html } from '@react-three/drei'

function CubeFace({
  position,
  rotation,
  Icon,
  name,
}) {
  return (
    <group
      position={position}
      rotation={rotation}
    >

      <Html
        transform
        occlude="blending"
        distanceFactor={3.5}
        className="three-face-wrapper"
        style={{
          pointerEvents: 'none',
        }}
      >

        <div className="three-face-content">

          <Icon className="three-face-icon" />

          <span className="three-face-label">
            {name}
          </span>

        </div>

      </Html>

    </group>
  )
}

export default CubeFace
