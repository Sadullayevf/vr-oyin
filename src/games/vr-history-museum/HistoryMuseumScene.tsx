import { OrbitControls, Stars } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { XR, XROrigin, createXRStore, useXR } from '@react-three/xr'
import { useEffect } from 'react'
import type { MuseumExhibit } from '../../data/museumExhibits'
import { Artifact } from './Artifact'
import { ExhibitPortal } from './ExhibitPortal'

interface HistoryMuseumSceneProps {
  store: ReturnType<typeof createXRStore>
  exhibits: MuseumExhibit[]
  activeExhibitId: string | null
  activeArtifactId: string | null
  completedExhibitIds: string[]
  onSelectExhibit: (exhibitId: string) => void
  onInspectArtifact: (artifactId: string) => void
  onSessionStateChange: (active: boolean) => void
}

export function HistoryMuseumScene({
  store,
  exhibits,
  activeExhibitId,
  activeArtifactId,
  completedExhibitIds,
  onSelectExhibit,
  onInspectArtifact,
  onSessionStateChange,
}: HistoryMuseumSceneProps) {
  const activeExhibit =
    exhibits.find((exhibit) => exhibit.id === activeExhibitId) ?? null

  const cameraTarget = activeExhibit
    ? [activeExhibit.zonePosition[0], 1.6, activeExhibit.zonePosition[2]] as const
    : ([0, 1.5, 0] as const)

  return (
    <div className="game-canvas">
      <Canvas
        camera={{ far: 90, fov: 58, near: 0.1, position: [0, 2.6, 11.5] }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
        shadows
      >
        <color args={['#071118']} attach="background" />
        <fog args={['#071118', 12, 40]} attach="fog" />
        <Stars count={900} depth={60} fade factor={3.2} radius={90} saturation={0} speed={0.4} />
        <MuseumLights exhibits={exhibits} />

        <XR store={store}>
          <XROrigin position={[0, 0, 0]} />
          <SessionBridge onSessionStateChange={onSessionStateChange} />
          <DesktopCameraControls target={cameraTarget} />
          <MuseumHall />

          {exhibits.map((exhibit) => (
            <ExhibitZone
              activeArtifactId={activeArtifactId}
              activeExhibitId={activeExhibitId}
              completed={completedExhibitIds.includes(exhibit.id)}
              exhibit={exhibit}
              key={exhibit.id}
              onInspectArtifact={onInspectArtifact}
              onSelectExhibit={onSelectExhibit}
            />
          ))}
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
}: {
  target: readonly [number, number, number]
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
      maxDistance={18}
      maxPolarAngle={Math.PI / 2.05}
      minDistance={6}
      minPolarAngle={Math.PI / 5}
      target={target}
    />
  )
}

function MuseumLights({ exhibits }: { exhibits: MuseumExhibit[] }) {
  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#d4efff', '#08131d', 0.95]} />

      <directionalLight
        castShadow
        intensity={1.1}
        position={[6, 12, 4]}
        shadow-camera-bottom={-18}
        shadow-camera-far={50}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-mapSize-height={2048}
        shadow-mapSize-width={2048}
      />

      <pointLight color="#ffda8a" intensity={22} position={[0, 5.4, 0]} />

      {exhibits.map((exhibit) => (
        <pointLight
          color={exhibit.accentColor}
          intensity={14}
          key={exhibit.id}
          position={[exhibit.zonePosition[0], 3.8, exhibit.zonePosition[2] - 0.8]}
        />
      ))}
    </>
  )
}

function MuseumHall() {
  return (
    <group>
      <mesh position={[0, -0.02, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[18, 72]} />
        <meshStandardMaterial color="#0f2230" metalness={0.12} roughness={0.92} />
      </mesh>

      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.8, 2.7, 72]} />
        <meshBasicMaterial color="#9fd7ff" opacity={0.75} transparent />
      </mesh>

      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial
          color="#133346"
          emissive="#0f3149"
          emissiveIntensity={0.48}
          metalness={0.3}
          roughness={0.26}
        />
      </mesh>

      <gridHelper args={[34, 34, '#274d66', '#132b3a']} position={[0, 0.03, 0]} />

      <mesh position={[0, 8, 0]}>
        <cylinderGeometry args={[18, 18, 0.8, 56]} />
        <meshStandardMaterial color="#0a1623" metalness={0.08} roughness={0.92} />
      </mesh>

      <mesh position={[0, 9.5, 0]}>
        <sphereGeometry args={[34, 28, 28, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#08131d" side={1} />
      </mesh>

      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2
        return (
          <group key={index} position={[Math.cos(angle) * 10.8, 2.4, Math.sin(angle) * 10.8]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.26, 0.32, 4.8, 18]} />
              <meshStandardMaterial color="#d8e6f5" metalness={0.28} roughness={0.42} />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
              <sphereGeometry args={[0.24, 18, 18]} />
              <meshStandardMaterial color="#ffd7a2" emissive="#ffbb62" emissiveIntensity={1.3} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

interface ExhibitZoneProps {
  exhibit: MuseumExhibit
  activeExhibitId: string | null
  activeArtifactId: string | null
  completed: boolean
  onSelectExhibit: (exhibitId: string) => void
  onInspectArtifact: (artifactId: string) => void
}

function ExhibitZone({
  exhibit,
  activeExhibitId,
  activeArtifactId,
  completed,
  onSelectExhibit,
  onInspectArtifact,
}: ExhibitZoneProps) {
  const isActive = activeExhibitId === exhibit.id

  return (
    <group position={exhibit.zonePosition}>
      <mesh castShadow position={[0, 0.02, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.45, 48]} />
        <meshStandardMaterial
          color={exhibit.themeColor}
          emissive={exhibit.themeColor}
          emissiveIntensity={isActive ? 0.42 : 0.16}
          metalness={0.2}
          roughness={0.36}
        />
      </mesh>

      <mesh castShadow position={[0, 2, -2.05]} receiveShadow>
        <boxGeometry args={[4.8, 4.2, 0.25]} />
        <meshStandardMaterial
          color="#102433"
          emissive={exhibit.themeColor}
          emissiveIntensity={isActive ? 0.4 : 0.18}
          metalness={0.2}
          opacity={0.92}
          roughness={0.48}
          transparent
        />
      </mesh>

      <mesh position={[0, 3.55, -1.78]}>
        <torusGeometry args={[1.35, 0.08, 18, 40]} />
        <meshStandardMaterial
          color={exhibit.accentColor}
          emissive={exhibit.accentColor}
          emissiveIntensity={isActive ? 1.1 : 0.42}
          metalness={0.52}
          roughness={0.2}
        />
      </mesh>

      <ExhibitPortal
        active={isActive}
        completed={completed}
        exhibit={exhibit}
        onSelect={onSelectExhibit}
      />

      {exhibit.artifacts.map((artifact) => (
        <Artifact
          accentColor={exhibit.accentColor}
          active={isActive || completed}
          artifact={artifact}
          key={artifact.id}
          onInspect={onInspectArtifact}
          selected={activeArtifactId === artifact.id}
          themeColor={exhibit.themeColor}
        />
      ))}
    </group>
  )
}
