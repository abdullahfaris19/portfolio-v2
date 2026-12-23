
function SceneLighting({ isDark }) {
  return (
    <>

      {/* General scene illumination */}
      <ambientLight
        intensity={isDark ? 0.65 : 1.2}
      />

      {/* Main light */}
      <directionalLight
        position={[4, 5, 5]}
        intensity={2.5}
        color="#ffffff"
      />

      {/* Emerald rim lighting */}
      <pointLight
        position={[-4, 2, -3]}
        intensity={18}
        distance={12}
        color="#34d399"
      />

      {/* Secondary fill light */}
      <pointLight
        position={[3, -2, 3]}
        intensity={8}
        distance={10}
        color="#a7f3d0"
      />

      {/* Soft overhead lighting */}
      <hemisphereLight
        args={[
          '#ffffff',
          '#064e3b',
          0.8,
        ]}
      />

    </>
  )
}

export default SceneLighting
