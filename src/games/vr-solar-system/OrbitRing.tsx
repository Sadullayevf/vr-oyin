import * as THREE from 'three'

interface OrbitRingProps {
  color: string
  faded?: boolean
  highlighted?: boolean
  radius: number
}

export function OrbitRing({
  color,
  faded = false,
  highlighted = false,
  radius,
}: OrbitRingProps) {
  const width = highlighted ? Math.max(0.45, radius * 0.005) : Math.max(faded ? 0.16 : 0.24, radius * 0.0024)
  const opacity = highlighted ? 0.28 : faded ? 0.04 : 0.09

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - width, radius + width, 160]} />
      <meshBasicMaterial color={color} opacity={opacity} transparent />
    </mesh>
  )
}
