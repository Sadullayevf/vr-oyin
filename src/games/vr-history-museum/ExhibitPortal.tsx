import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { MuseumExhibit } from '../../data/museumExhibits'

interface ExhibitPortalProps {
  exhibit: MuseumExhibit
  active: boolean
  completed: boolean
  onSelect: (exhibitId: string) => void
}

export function ExhibitPortal({ exhibit, active, completed, onSelect }: ExhibitPortalProps) {
  const groupRef = useRef<Group>(null)

  useFrame((state) => {
    const group = groupRef.current

    if (!group) {
      return
    }

    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.4 + exhibit.zonePosition[0]) * 0.03
    group.scale.setScalar(active ? pulse * 1.03 : pulse)
  })

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      <mesh
        castShadow
        onClick={(event) => {
          event.stopPropagation()
          onSelect(exhibit.id)
        }}
        receiveShadow
      >
        <cylinderGeometry args={[0.78, 0.95, 0.24, 32]} />
        <meshStandardMaterial
          color={active ? exhibit.accentColor : '#dbe8f2'}
          emissive={exhibit.themeColor}
          emissiveIntensity={active ? 0.95 : completed ? 0.58 : 0.28}
          metalness={0.42}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.72, 48]} />
        <meshBasicMaterial
          color={completed ? '#fff2c9' : exhibit.accentColor}
          opacity={active ? 0.94 : 0.6}
          transparent
        />
      </mesh>

      <mesh castShadow position={[0, 0.44, 0]} receiveShadow>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial
          color={completed ? '#fff4cf' : exhibit.accentColor}
          emissive={exhibit.accentColor}
          emissiveIntensity={active ? 1.4 : 0.65}
          metalness={0.24}
          roughness={0.24}
        />
      </mesh>
    </group>
  )
}
