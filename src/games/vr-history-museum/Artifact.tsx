import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { MuseumArtifact } from '../../data/museumExhibits'

interface ArtifactProps {
  artifact: MuseumArtifact
  active: boolean
  selected: boolean
  accentColor: string
  themeColor: string
  onInspect: (artifactId: string) => void
}

export function Artifact({
  artifact,
  active,
  selected,
  accentColor,
  themeColor,
  onInspect,
}: ArtifactProps) {
  const groupRef = useRef<Group>(null)

  useFrame((state) => {
    const group = groupRef.current

    if (!group) {
      return
    }

    const elapsed = state.clock.elapsedTime + artifact.scale
    const hover = active ? Math.sin(elapsed * 1.4) * 0.07 : 0
    const spin = selected ? 0.8 : active ? 0.35 : 0.12

    group.position.y = artifact.position[1] + hover
    group.rotation.y = elapsed * spin
    group.scale.setScalar(selected ? artifact.scale * 1.08 : artifact.scale)
  })

  const baseOpacity = active ? 0.96 : 0.45

  return (
    <group ref={groupRef} position={artifact.position}>
      <mesh
        castShadow
        onClick={(event) => {
          event.stopPropagation()

          if (active) {
            onInspect(artifact.id)
          }
        }}
        receiveShadow
      >
        <cylinderGeometry args={[0.34, 0.42, 0.16, 24]} />
        <meshStandardMaterial
          color={selected ? accentColor : '#dfe9f5'}
          emissive={selected ? accentColor : themeColor}
          emissiveIntensity={selected ? 0.9 : 0.25}
          metalness={0.28}
          opacity={baseOpacity}
          roughness={0.44}
          transparent
        />
      </mesh>

      <group position={[0, 0.34, 0]}>
        <ArtifactShape
          accentColor={accentColor}
          artifact={artifact}
          baseOpacity={baseOpacity}
          selected={selected}
          themeColor={themeColor}
        />
      </group>
    </group>
  )
}

interface ArtifactShapeProps {
  artifact: MuseumArtifact
  selected: boolean
  accentColor: string
  themeColor: string
  baseOpacity: number
}

function ArtifactShape({
  artifact,
  selected,
  accentColor,
  themeColor,
  baseOpacity,
}: ArtifactShapeProps) {
  const color = selected ? accentColor : '#f4f0df'
  const emissive = selected ? accentColor : themeColor

  switch (artifact.variant) {
    case 'astrolabe':
      return (
        <>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.34, 0.06, 18, 40]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={selected ? 1 : 0.32}
              metalness={0.72}
              opacity={baseOpacity}
              roughness={0.24}
              transparent
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.16, 0.24, 28]} />
            <meshBasicMaterial color={accentColor} opacity={baseOpacity} transparent />
          </mesh>
        </>
      )

    case 'bust':
      return (
        <>
          <mesh castShadow position={[0, 0.18, 0]} receiveShadow>
            <cylinderGeometry args={[0.15, 0.22, 0.36, 20]} />
            <meshStandardMaterial color={color} metalness={0.16} opacity={baseOpacity} roughness={0.56} transparent />
          </mesh>
          <mesh castShadow position={[0, 0.5, 0]} receiveShadow>
            <sphereGeometry args={[0.18, 20, 20]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={selected ? 0.5 : 0.1}
              opacity={baseOpacity}
              roughness={0.52}
              transparent
            />
          </mesh>
        </>
      )

    case 'globe':
      return (
        <>
          <mesh castShadow position={[0, 0.22, 0]} receiveShadow>
            <sphereGeometry args={[0.27, 24, 24]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={selected ? 0.6 : 0.18}
              metalness={0.3}
              opacity={baseOpacity}
              roughness={0.3}
              transparent
            />
          </mesh>
          <mesh castShadow position={[0, -0.02, 0]} receiveShadow>
            <cylinderGeometry args={[0.04, 0.06, 0.32, 16]} />
            <meshStandardMaterial color={accentColor} metalness={0.68} opacity={baseOpacity} roughness={0.25} transparent />
          </mesh>
        </>
      )

    case 'jar':
      return (
        <>
          <mesh castShadow position={[0, 0.18, 0]} receiveShadow>
            <cylinderGeometry args={[0.18, 0.24, 0.44, 18]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={selected ? 0.35 : 0.08}
              opacity={baseOpacity}
              roughness={0.5}
              transparent
            />
          </mesh>
          <mesh castShadow position={[0, 0.46, 0]} receiveShadow>
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshStandardMaterial color={accentColor} opacity={baseOpacity} roughness={0.42} transparent />
          </mesh>
        </>
      )

    case 'manuscript':
      return (
        <>
          <mesh castShadow position={[-0.11, 0.04, 0]} receiveShadow rotation={[0, 0, -0.18]}>
            <boxGeometry args={[0.2, 0.03, 0.28]} />
            <meshStandardMaterial color={color} opacity={baseOpacity} roughness={0.8} transparent />
          </mesh>
          <mesh castShadow position={[0.11, 0.04, 0]} receiveShadow rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.2, 0.03, 0.28]} />
            <meshStandardMaterial color="#f8f4e8" opacity={baseOpacity} roughness={0.84} transparent />
          </mesh>
        </>
      )

    case 'minaret':
      return (
        <>
          <mesh castShadow position={[0, 0.24, 0]} receiveShadow>
            <cylinderGeometry args={[0.13, 0.17, 0.55, 18]} />
            <meshStandardMaterial color={color} opacity={baseOpacity} roughness={0.42} transparent />
          </mesh>
          <mesh castShadow position={[0, 0.61, 0]} receiveShadow>
            <coneGeometry args={[0.14, 0.18, 18]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={emissive}
              emissiveIntensity={selected ? 0.65 : 0.18}
              opacity={baseOpacity}
              roughness={0.28}
              transparent
            />
          </mesh>
        </>
      )

    case 'tablet':
      return (
        <mesh castShadow position={[0, 0.25, 0]} receiveShadow rotation={[0.08, 0, 0]}>
          <boxGeometry args={[0.34, 0.5, 0.08]} />
          <meshStandardMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={selected ? 0.3 : 0.1}
            opacity={baseOpacity}
            roughness={0.76}
            transparent
          />
        </mesh>
      )

    case 'arch':
    default:
      return (
        <>
          <mesh castShadow position={[-0.18, 0.2, 0]} receiveShadow>
            <boxGeometry args={[0.12, 0.44, 0.12]} />
            <meshStandardMaterial color={color} opacity={baseOpacity} roughness={0.54} transparent />
          </mesh>
          <mesh castShadow position={[0.18, 0.2, 0]} receiveShadow>
            <boxGeometry args={[0.12, 0.44, 0.12]} />
            <meshStandardMaterial color={color} opacity={baseOpacity} roughness={0.54} transparent />
          </mesh>
          <mesh castShadow position={[0, 0.45, 0]} receiveShadow>
            <boxGeometry args={[0.48, 0.12, 0.12]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={emissive}
              emissiveIntensity={selected ? 0.58 : 0.14}
              opacity={baseOpacity}
              roughness={0.3}
              transparent
            />
          </mesh>
        </>
      )
  }
}
