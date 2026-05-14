import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import type { Group } from 'three'
import type { ArenaTargetData } from './useTargetArenaState'

const TARGET_PALETTES = [
  {
    core: '#ff875c',
    flash: '#ffd59a',
    glow: '#ff5c2c',
    hover: '#ffc7a7',
    ring: '#ffe6d8',
  },
  {
    core: '#72e0ff',
    flash: '#c0f3ff',
    glow: '#2fc2ff',
    hover: '#cff7ff',
    ring: '#e6fdff',
  },
  {
    core: '#ffe36c',
    flash: '#fff6be',
    glow: '#ffb92a',
    hover: '#fff5b4',
    ring: '#fff8da',
  },
]

interface TargetProps {
  target: ArenaTargetData
  disabled: boolean
  onHit: (id: number) => void
}

export function Target({ target, disabled, onHit }: TargetProps) {
  const groupRef = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const isHit = target.hitAt !== null
  const palette = TARGET_PALETTES[target.colorIndex % TARGET_PALETTES.length]

  useFrame((state) => {
    const node = groupRef.current

    if (!node) {
      return
    }

    const elapsed = state.clock.elapsedTime + target.bobOffset
    const bob = Math.sin(elapsed * 2.2) * 0.14
    const sway = Math.cos(elapsed * 1.3) * 0.12
    const pulse = 1 + Math.sin(elapsed * 6.5) * 0.04
    const hitProgress =
      target.hitAt === null ? 0 : Math.min((performance.now() - target.hitAt) / 220, 1)
    const hoverScale = hovered && !disabled ? 1.08 : 1
    const hitScale = target.hitAt === null ? 1 : 1 + hitProgress * 0.85
    const scale = target.size * pulse * hoverScale * hitScale

    node.position.set(
      target.position[0] + sway * 0.45,
      target.position[1] + bob,
      target.position[2],
    )
    node.rotation.x = Math.sin(elapsed * 0.7) * 0.08
    node.rotation.y = elapsed * target.spinSpeed
    node.rotation.z = Math.cos(elapsed * 0.5) * 0.06
    node.scale.setScalar(scale)
  })

  return (
    <group ref={groupRef} position={target.position}>
      <mesh
        castShadow
        onClick={(event) => {
          event.stopPropagation()

          if (disabled || isHit) {
            return
          }

          onHit(target.id)
        }}
        onPointerOut={() => setHovered(false)}
        onPointerOver={() => {
          if (!disabled) {
            setHovered(true)
          }
        }}
        pointerEventsType={{ deny: 'grab' }}
        receiveShadow
      >
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial
          color={isHit ? '#ffffff' : palette.core}
          emissive={isHit ? palette.flash : hovered ? palette.hover : palette.glow}
          emissiveIntensity={isHit ? 2.4 : hovered ? 1.15 : 0.78}
          metalness={0.28}
          roughness={0.24}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.08, 18, 48]} />
        <meshStandardMaterial
          color={isHit ? '#fff5ce' : palette.ring}
          emissive={isHit ? palette.flash : palette.glow}
          emissiveIntensity={isHit ? 1.9 : 0.75}
          metalness={0.62}
          roughness={0.22}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} scale={isHit ? 1.45 : 1}>
        <ringGeometry args={[0.88, 1.08, 40]} />
        <meshBasicMaterial
          color={isHit ? palette.flash : palette.ring}
          opacity={isHit ? 0.96 : 0.34}
          transparent
        />
      </mesh>
    </group>
  )
}
