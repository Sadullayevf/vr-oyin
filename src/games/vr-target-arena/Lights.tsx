export function Lights() {
  return (
    <>
      <ambientLight intensity={0.38} />
      <hemisphereLight args={['#a8e6ff', '#08131d', 1.1]} />

      <directionalLight
        castShadow
        intensity={1.45}
        position={[6, 10, 4]}
        shadow-camera-bottom={-14}
        shadow-camera-far={34}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-mapSize-height={2048}
        shadow-mapSize-width={2048}
      />

      <spotLight
        angle={0.4}
        color="#8ad9ff"
        intensity={16}
        penumbra={0.7}
        position={[-6, 8, 6]}
      />

      <pointLight color="#ffb86c" intensity={18} position={[0, 4.2, -7]} />
    </>
  )
}
