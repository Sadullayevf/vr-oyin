import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import type { MeshStandardMaterial, Group } from 'three'
import type { AnatomyOrgan } from '../../data/anatomyOrgans'

interface OrganModelProps {
  organ: AnatomyOrgan
  selected: boolean
  visible: boolean
  onSelect: (organId: string) => void
}

export function OrganModel({ organ, selected, visible, onSelect }: OrganModelProps) {
  const groupRef = useRef<Group>(null)
  const materialRef = useRef<MeshStandardMaterial>(null)

  useFrame((state) => {
    if (!groupRef.current || !materialRef.current) {
      return
    }

    const pulse = selected ? 1 + Math.sin(state.clock.elapsedTime * 4) * 0.04 : 1

    groupRef.current.scale.set(
      organ.scale[0] * pulse,
      organ.scale[1] * pulse,
      organ.scale[2] * pulse,
    )
    materialRef.current.emissiveIntensity = selected ? 0.72 : 0.18
  })

  if (!visible) {
    return null
  }

  return (
    <group ref={groupRef} position={organ.position}>
      <group
        onClick={(event) => {
          event.stopPropagation()
          onSelect(organ.id)
        }}
      >
        <OrganGeometry materialRef={materialRef} organ={organ} selected={selected} />
      </group>

      {selected && (
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.72, 40]} />
          <meshBasicMaterial color={organ.displayColor} opacity={0.92} transparent />
        </mesh>
      )}
    </group>
  )
}

function OrganGeometry({
  organ,
  selected,
  materialRef,
}: {
  organ: AnatomyOrgan
  selected: boolean
  materialRef: RefObject<MeshStandardMaterial | null>
}) {
  const baseMaterialProps = {
    color: organ.displayColor,
    emissive: organ.displayColor,
    metalness: 0.15,
    roughness: 0.34,
    transparent: true,
    opacity: selected ? 1 : 0.94,
  }

  switch (organ.id) {
    case 'heart':
      return (
        <>
          <mesh castShadow receiveShadow>
            <octahedronGeometry args={[0.34, 1]} />
            <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[-0.13, 0.22, 0]} receiveShadow>
            <sphereGeometry args={[0.16, 18, 18]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[0.13, 0.22, 0]} receiveShadow>
            <sphereGeometry args={[0.16, 18, 18]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
        </>
      )

    case 'lungs':
      return (
        <>
          <mesh castShadow position={[-0.22, 0.05, 0]} receiveShadow>
            <sphereGeometry args={[0.34, 24, 24]} />
            <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[0.22, 0.05, 0]} receiveShadow>
            <sphereGeometry args={[0.34, 24, 24]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
        </>
      )

    case 'liver':
      return (
        <mesh castShadow rotation={[0.12, 0.18, -0.14]} receiveShadow>
          <sphereGeometry args={[0.42, 26, 26]} />
          <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
        </mesh>
      )

    case 'stomach':
      return (
        <>
          <mesh castShadow rotation={[0.18, 0.1, 0.5]} receiveShadow>
            <capsuleGeometry args={[0.2, 0.54, 10, 18]} />
            <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[0.18, -0.22, 0]} receiveShadow rotation={[0, 0, 0.5]}>
            <cylinderGeometry args={[0.06, 0.08, 0.28, 16]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
        </>
      )

    case 'brain':
      return (
        <>
          <mesh castShadow position={[0, 0.08, 0]} receiveShadow>
            <sphereGeometry args={[0.34, 24, 24]} />
            <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[-0.18, 0.02, 0]} receiveShadow>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[0.18, 0.02, 0]} receiveShadow>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
        </>
      )

    case 'kidneys':
      return (
        <>
          <mesh castShadow position={[-0.25, 0, 0]} receiveShadow rotation={[Math.PI / 2, 0, 0.35]}>
            <torusGeometry args={[0.18, 0.1, 16, 32, Math.PI * 1.4]} />
            <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[0.25, 0, 0]} receiveShadow rotation={[Math.PI / 2, 0, -0.35]}>
            <torusGeometry args={[0.18, 0.1, 16, 32, Math.PI * 1.4]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
        </>
      )

    case 'intestines':
      return (
        <>
          {[-0.16, 0, 0.16].map((offset) => (
            <mesh key={offset} castShadow position={[0, offset, 0]} receiveShadow rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.36 - Math.abs(offset) * 0.2, 0.08, 16, 40]} />
              <meshStandardMaterial ref={offset === -0.16 ? materialRef : undefined} {...baseMaterialProps} />
            </mesh>
          ))}
        </>
      )

    case 'vessels':
      return (
        <>
          <mesh castShadow position={[0, 0, 0]} receiveShadow>
            <cylinderGeometry args={[0.07, 0.08, 1.2, 18]} />
            <meshStandardMaterial ref={materialRef} {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[-0.2, 0.42, 0]} receiveShadow rotation={[0, 0, 0.5]}>
            <cylinderGeometry args={[0.03, 0.04, 0.46, 12]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
          <mesh castShadow position={[0.2, 0.42, 0]} receiveShadow rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.03, 0.04, 0.46, 12]} />
            <meshStandardMaterial {...baseMaterialProps} />
          </mesh>
        </>
      )

    default:
      return null
  }
}
