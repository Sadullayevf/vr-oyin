import { OrbitControls, Stars } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { XR, XROrigin, createXRStore, useXR } from '@react-three/xr'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Floor } from './Floor'
import { Lights } from './Lights'
import { Target } from './Target'
import type { ArenaGamePhase, ArenaPlayerAnchor, ArenaTargetData } from './useTargetArenaState'

interface TargetArenaCanvasProps {
  store: ReturnType<typeof createXRStore>
  phase: ArenaGamePhase
  targets: ArenaTargetData[]
  onHitTarget: (id: number) => void
  onPlayerAnchorChange: (anchor: ArenaPlayerAnchor) => void
  onSessionStateChange: (active: boolean) => void
}

export function TargetArenaCanvas({
  store,
  phase,
  targets,
  onHitTarget,
  onPlayerAnchorChange,
  onSessionStateChange,
}: TargetArenaCanvasProps) {
  return (
    <div className="game-canvas">
      <Canvas
        camera={{ far: 60, fov: 60, near: 0.1, position: [0, 1.7, 6.5] }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
        shadows
      >
        <SceneContent
          onHitTarget={onHitTarget}
          onPlayerAnchorChange={onPlayerAnchorChange}
          onSessionStateChange={onSessionStateChange}
          phase={phase}
          store={store}
          targets={targets}
        />
      </Canvas>
    </div>
  )
}

function SceneContent({
  store,
  phase,
  targets,
  onHitTarget,
  onPlayerAnchorChange,
  onSessionStateChange,
}: TargetArenaCanvasProps) {
  return (
    <>
      <color args={['#07111a']} attach="background" />
      <fog args={['#07111a', 12, 30]} attach="fog" />
      <Stars count={1200} depth={40} fade factor={4} radius={75} saturation={0} speed={0.5} />
      <Lights />

      <XR store={store}>
        <XROrigin position={[0, 0, 0]} />
        <SessionBridge onSessionStateChange={onSessionStateChange} />
        <PlayerAnchorTracker onPlayerAnchorChange={onPlayerAnchorChange} />
        <DesktopCameraControls />
        <ArenaShell />
        <Floor />

        {targets.map((target) => (
          <Target
            disabled={phase !== 'playing'}
            key={target.id}
            onHit={onHitTarget}
            target={target}
          />
        ))}
      </XR>
    </>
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

function PlayerAnchorTracker({
  onPlayerAnchorChange,
}: {
  onPlayerAnchorChange: (anchor: ArenaPlayerAnchor) => void
}) {
  const position = useMemo(() => new THREE.Vector3(), [])
  const forward = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])

  useFrame(({ camera }) => {
    camera.getWorldPosition(position)
    camera.getWorldDirection(forward)
    right.crossVectors(forward, up).normalize()

    if (right.lengthSq() < 0.001) {
      right.set(1, 0, 0)
    }

    onPlayerAnchorChange({
      forward: [forward.x, forward.y, forward.z],
      position: [position.x, position.y, position.z],
      right: [right.x, right.y, right.z],
    })
  })

  return null
}

function DesktopCameraControls() {
  const session = useXR((state) => state.session)

  if (session) {
    return null
  }

  return (
    <OrbitControls
      enableDamping
      enablePan={false}
      makeDefault
      maxDistance={10}
      maxPolarAngle={Math.PI / 2.05}
      minDistance={4.25}
      minPolarAngle={Math.PI / 5}
      target={[0, 1.6, 0]}
    />
  )
}

function ArenaShell() {
  const columnPositions = useMemo(
    () =>
      Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2
        return [Math.cos(angle) * 8.6, 1.8, Math.sin(angle) * 8.6] as const
      }),
    [],
  )

  return (
    <group>
      <mesh position={[0, 10, 0]}>
        <sphereGeometry args={[40, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#0a1623" side={THREE.BackSide} />
      </mesh>

      <mesh castShadow position={[0, 3.1, -10.8]} receiveShadow>
        <boxGeometry args={[18, 6, 0.4]} />
        <meshStandardMaterial
          color="#173447"
          emissive="#102536"
          emissiveIntensity={0.4}
          metalness={0.3}
          opacity={0.92}
          roughness={0.42}
          transparent
        />
      </mesh>

      <mesh castShadow position={[-8.7, 3.1, 0]} receiveShadow rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[16, 6, 0.4]} />
        <meshStandardMaterial
          color="#132c3d"
          emissive="#0d1f2c"
          emissiveIntensity={0.34}
          metalness={0.28}
          opacity={0.78}
          roughness={0.48}
          transparent
        />
      </mesh>

      <mesh castShadow position={[8.7, 3.1, 0]} receiveShadow rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[16, 6, 0.4]} />
        <meshStandardMaterial
          color="#132c3d"
          emissive="#0d1f2c"
          emissiveIntensity={0.34}
          metalness={0.28}
          opacity={0.78}
          roughness={0.48}
          transparent
        />
      </mesh>

      <mesh position={[0, 4.8, -6.8]} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[4.2, 0.14, 20, 72]} />
        <meshStandardMaterial color="#4fcfff" emissive="#2da9ff" emissiveIntensity={1.15} />
      </mesh>

      {columnPositions.map((position, index) => (
        <group key={index} position={position}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.23, 0.3, 3.6, 18]} />
            <meshStandardMaterial color="#89c4e4" metalness={0.7} roughness={0.25} />
          </mesh>

          <mesh position={[0, 1.95, 0]}>
            <sphereGeometry args={[0.32, 18, 18]} />
            <meshStandardMaterial
              color="#fff1c3"
              emissive="#ffcb7d"
              emissiveIntensity={1.5}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
