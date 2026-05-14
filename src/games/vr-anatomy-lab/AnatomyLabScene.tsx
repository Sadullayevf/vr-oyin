import { ContactShadows, OrbitControls, Stars } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { XR, XROrigin, createXRStore, useXR } from '@react-three/xr'
import { useEffect } from 'react'
import type { AnatomyOrgan } from '../../data/anatomyOrgans'
import type { AnatomyLayer } from './hooks/useAnatomyState'
import { AnatomyBody } from './AnatomyBody'

interface AnatomyLabSceneProps {
  store: ReturnType<typeof createXRStore>
  organs: AnatomyOrgan[]
  layer: AnatomyLayer
  selectedOrganId: string | null
  focusMode: boolean
  onSelectOrgan: (organId: string) => void
  onSessionStateChange: (active: boolean) => void
}

export function AnatomyLabScene({
  store,
  organs,
  layer,
  selectedOrganId,
  focusMode,
  onSelectOrgan,
  onSessionStateChange,
}: AnatomyLabSceneProps) {
  const selectedOrgan = organs.find((organ) => organ.id === selectedOrganId) ?? null
  const target = focusMode && selectedOrgan ? selectedOrgan.position : ([0, 1.8, 0] as [number, number, number])

  return (
    <div className="game-canvas">
      <Canvas
        camera={{ far: 80, fov: 52, near: 0.1, position: [0, 2.3, 7.4] }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
        shadows
      >
        <color args={['#071018']} attach="background" />
        <fog args={['#071018', 10, 32]} attach="fog" />
        <Stars count={800} depth={40} fade factor={3.2} radius={80} saturation={0} speed={0.3} />
        <LabLights selectedOrgan={selectedOrgan} />

        <XR store={store}>
          <XROrigin position={[0, 0, 0]} />
          <SessionBridge onSessionStateChange={onSessionStateChange} />
          <DesktopCameraControls focusMode={focusMode} target={target} />
          <LabEnvironment />
          <AnatomyBody
            layer={layer}
            onSelectOrgan={onSelectOrgan}
            organs={organs}
            selectedOrganId={selectedOrganId}
          />
        </XR>
      </Canvas>
    </div>
  )
}

function SessionBridge({
  onSessionStateChange,
}: {
  onSessionStateChange: (active: boolean) => void
}) {
  const session = useXR((state) => state.session)

  useEffect(() => {
    onSessionStateChange(Boolean(session))
  }, [onSessionStateChange, session])

  useEffect(() => {
    return () => {
      onSessionStateChange(false)
    }
  }, [onSessionStateChange])

  return null
}

function DesktopCameraControls({
  target,
  focusMode,
}: {
  target: [number, number, number]
  focusMode: boolean
}) {
  const session = useXR((state) => state.session)

  if (session) {
    return null
  }

  return (
    <OrbitControls
      enableDamping
      enablePan={false}
      makeDefault
      maxDistance={focusMode ? 5.6 : 10}
      maxPolarAngle={Math.PI / 2.02}
      minDistance={focusMode ? 2.5 : 4.2}
      minPolarAngle={Math.PI / 5}
      target={target}
    />
  )
}

function LabLights({ selectedOrgan }: { selectedOrgan: AnatomyOrgan | null }) {
  return (
    <>
      <ambientLight intensity={0.52} />
      <hemisphereLight args={['#d7f1ff', '#07121b', 1.05]} />

      <directionalLight
        castShadow
        intensity={1.2}
        position={[6, 10, 5]}
        shadow-camera-bottom={-14}
        shadow-camera-far={40}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-mapSize-height={2048}
        shadow-mapSize-width={2048}
      />

      <spotLight
        angle={0.42}
        color="#b1efff"
        intensity={18}
        penumbra={0.7}
        position={[-6, 9, 6]}
      />

      <pointLight color="#ffc58b" intensity={14} position={[0, 4.5, 2]} />

      {selectedOrgan && (
        <pointLight
          color={selectedOrgan.displayColor}
          intensity={12}
          position={[
            selectedOrgan.position[0],
            selectedOrgan.position[1] + 0.7,
            selectedOrgan.position[2] + 1.2,
          ]}
        />
      )}
    </>
  )
}

function LabEnvironment() {
  return (
    <group>
      <mesh position={[0, -0.04, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[16, 72]} />
        <meshStandardMaterial color="#112231" metalness={0.18} roughness={0.18} />
      </mesh>

      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.2, 3.1, 72]} />
        <meshBasicMaterial color="#7cd8ff" opacity={0.82} transparent />
      </mesh>

      <mesh castShadow position={[0, 0.22, 0]} receiveShadow>
        <cylinderGeometry args={[1.8, 2.2, 0.38, 48]} />
        <meshStandardMaterial
          color="#18384c"
          emissive="#15354a"
          emissiveIntensity={0.32}
          metalness={0.4}
          roughness={0.22}
        />
      </mesh>

      <ContactShadows blur={2.2} far={8} opacity={0.65} position={[0, 0.02, 0]} scale={6} />

      <MedicalPanel position={[-4.8, 2.7, -2.4]} rotation={[0, 0.62, 0]} />
      <MedicalPanel position={[4.8, 2.7, -2.4]} rotation={[0, -0.62, 0]} />
      <MedicalPanel position={[0, 3.1, -5.4]} rotation={[0, 0, 0]} />

      <mesh position={[0, 8.4, 0]}>
        <cylinderGeometry args={[14, 14, 0.6, 48]} />
        <meshStandardMaterial color="#0b1520" metalness={0.08} roughness={0.9} />
      </mesh>

      <mesh position={[0, 9.5, 0]}>
        <sphereGeometry args={[28, 28, 28, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#08121b" side={1} />
      </mesh>
    </group>
  )
}

function MedicalPanel({
  position,
  rotation,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.6, 2.4, 0.18]} />
        <meshStandardMaterial
          color="#153247"
          emissive="#173d55"
          emissiveIntensity={0.28}
          metalness={0.35}
          opacity={0.76}
          roughness={0.24}
          transparent
        />
      </mesh>

      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[2.8, 1.65]} />
        <meshBasicMaterial color="#9de7ff" opacity={0.18} transparent />
      </mesh>
    </group>
  )
}
