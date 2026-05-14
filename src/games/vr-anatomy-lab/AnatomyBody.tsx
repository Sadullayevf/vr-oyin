import type { AnatomyOrgan } from '../../data/anatomyOrgans'
import type { AnatomyLayer } from './hooks/useAnatomyState'
import { OrganModel } from './OrganModel'

interface AnatomyBodyProps {
  organs: AnatomyOrgan[]
  layer: AnatomyLayer
  selectedOrganId: string | null
  onSelectOrgan: (organId: string) => void
}

export function AnatomyBody({
  organs,
  layer,
  selectedOrganId,
  onSelectOrgan,
}: AnatomyBodyProps) {
  return (
    <group position={[0, 0.1, 0]}>
      {(layer === 'external' || layer === 'organs' || layer === 'selected') && (
        <BodyShell transparent={layer !== 'external'} />
      )}

      {layer === 'skeletal' && <SkeletonLayer />}
      {layer === 'muscular' && <MuscleLayer />}

      {(layer === 'organs' || layer === 'selected') &&
        organs.map((organ) => (
          <OrganModel
            key={organ.id}
            onSelect={onSelectOrgan}
            organ={organ}
            selected={selectedOrganId === organ.id}
            visible={layer === 'organs' ? true : selectedOrganId === organ.id}
          />
        ))}
    </group>
  )
}

function BodyShell({ transparent }: { transparent: boolean }) {
  const opacity = transparent ? 0.16 : 0.88
  const emissiveIntensity = transparent ? 0.12 : 0.04

  return (
    <group>
      <mesh castShadow position={[0, 3.2, 0]} receiveShadow>
        <sphereGeometry args={[0.5, 28, 28]} />
        <meshStandardMaterial
          color="#d9c7bb"
          emissive="#d9c7bb"
          emissiveIntensity={emissiveIntensity}
          metalness={0.02}
          opacity={opacity}
          roughness={0.72}
          transparent
        />
      </mesh>

      <mesh castShadow position={[0, 1.95, 0]} receiveShadow>
        <capsuleGeometry args={[0.72, 1.95, 12, 26]} />
        <meshStandardMaterial
          color="#d7bcae"
          emissive="#e4bda8"
          emissiveIntensity={emissiveIntensity}
          metalness={0.02}
          opacity={opacity}
          roughness={0.7}
          transparent
        />
      </mesh>

      <mesh castShadow position={[0, 0.7, 0]} receiveShadow>
        <capsuleGeometry args={[0.52, 0.86, 10, 20]} />
        <meshStandardMaterial
          color="#d1b3a5"
          emissive="#d6b19d"
          emissiveIntensity={emissiveIntensity}
          metalness={0.02}
          opacity={opacity}
          roughness={0.74}
          transparent
        />
      </mesh>

      <LimbShell position={[-0.95, 2.05, 0]} rotation={[0, 0, 0.12]} transparent={transparent} />
      <LimbShell position={[0.95, 2.05, 0]} rotation={[0, 0, -0.12]} transparent={transparent} />
      <LegShell position={[-0.34, -0.8, 0]} rotation={[0, 0, 0.04]} transparent={transparent} />
      <LegShell position={[0.34, -0.8, 0]} rotation={[0, 0, -0.04]} transparent={transparent} />
    </group>
  )
}

function LimbShell({
  position,
  rotation,
  transparent,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  transparent: boolean
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow position={[0, -0.42, 0]} receiveShadow>
        <capsuleGeometry args={[0.18, 0.86, 10, 18]} />
        <meshStandardMaterial color="#d7bcae" opacity={transparent ? 0.14 : 0.82} roughness={0.72} transparent />
      </mesh>
      <mesh castShadow position={[0, -1.28, 0]} receiveShadow>
        <capsuleGeometry args={[0.14, 0.82, 10, 18]} />
        <meshStandardMaterial color="#d7bcae" opacity={transparent ? 0.14 : 0.82} roughness={0.72} transparent />
      </mesh>
    </group>
  )
}

function LegShell({
  position,
  rotation,
  transparent,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  transparent: boolean
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow position={[0, -0.72, 0]} receiveShadow>
        <capsuleGeometry args={[0.24, 1.16, 10, 18]} />
        <meshStandardMaterial color="#d1b3a5" opacity={transparent ? 0.14 : 0.84} roughness={0.72} transparent />
      </mesh>
      <mesh castShadow position={[0, -1.94, 0]} receiveShadow>
        <capsuleGeometry args={[0.18, 1.02, 10, 18]} />
        <meshStandardMaterial color="#d1b3a5" opacity={transparent ? 0.14 : 0.84} roughness={0.72} transparent />
      </mesh>
    </group>
  )
}

function SkeletonLayer() {
  return (
    <group>
      <mesh castShadow position={[0, 3.18, 0]} receiveShadow>
        <sphereGeometry args={[0.46, 24, 24]} />
        <meshStandardMaterial color="#f2f0ec" metalness={0.08} roughness={0.55} />
      </mesh>

      <mesh castShadow position={[0, 1.8, 0]} receiveShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.4, 18]} />
        <meshStandardMaterial color="#efede7" metalness={0.06} roughness={0.58} />
      </mesh>

      <mesh position={[0, 2.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.08, 18, 36]} />
        <meshStandardMaterial color="#f1efe9" metalness={0.06} roughness={0.58} />
      </mesh>

      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.08, 18, 36]} />
        <meshStandardMaterial color="#f1efe9" metalness={0.06} roughness={0.58} />
      </mesh>

      {[-0.95, 0.95].map((x) => (
        <group key={x} position={[x, 2.05, 0]} rotation={[0, 0, x < 0 ? 0.12 : -0.12]}>
          <mesh castShadow position={[0, -0.44, 0]} receiveShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.92, 14]} />
            <meshStandardMaterial color="#f1efe9" metalness={0.06} roughness={0.58} />
          </mesh>
          <mesh castShadow position={[0, -1.28, 0]} receiveShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.84, 14]} />
            <meshStandardMaterial color="#f1efe9" metalness={0.06} roughness={0.58} />
          </mesh>
        </group>
      ))}

      {[-0.34, 0.34].map((x) => (
        <group key={x} position={[x, -0.78, 0]} rotation={[0, 0, x < 0 ? 0.04 : -0.04]}>
          <mesh castShadow position={[0, -0.8, 0]} receiveShadow>
            <cylinderGeometry args={[0.1, 0.12, 1.3, 14]} />
            <meshStandardMaterial color="#f1efe9" metalness={0.06} roughness={0.58} />
          </mesh>
          <mesh castShadow position={[0, -2.05, 0]} receiveShadow>
            <cylinderGeometry args={[0.08, 0.09, 1.05, 14]} />
            <meshStandardMaterial color="#f1efe9" metalness={0.06} roughness={0.58} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function MuscleLayer() {
  return (
    <group>
      <mesh castShadow position={[0, 3.16, 0]} receiveShadow>
        <sphereGeometry args={[0.46, 24, 24]} />
        <meshStandardMaterial color="#b55d5a" emissive="#7c3734" emissiveIntensity={0.12} roughness={0.46} />
      </mesh>

      <mesh castShadow position={[0, 1.9, 0]} receiveShadow>
        <capsuleGeometry args={[0.7, 1.9, 12, 24]} />
        <meshStandardMaterial color="#b9484a" emissive="#7b2828" emissiveIntensity={0.16} roughness={0.42} />
      </mesh>

      <mesh castShadow position={[0, 0.7, 0]} receiveShadow>
        <capsuleGeometry args={[0.48, 0.78, 10, 20]} />
        <meshStandardMaterial color="#ad4345" emissive="#782426" emissiveIntensity={0.14} roughness={0.44} />
      </mesh>

      {[-0.95, 0.95].map((x) => (
        <group key={x} position={[x, 2.05, 0]} rotation={[0, 0, x < 0 ? 0.12 : -0.12]}>
          <mesh castShadow position={[0, -0.42, 0]} receiveShadow>
            <capsuleGeometry args={[0.18, 0.86, 10, 18]} />
            <meshStandardMaterial color="#b84f51" emissive="#782d2f" emissiveIntensity={0.1} roughness={0.44} />
          </mesh>
          <mesh castShadow position={[0, -1.28, 0]} receiveShadow>
            <capsuleGeometry args={[0.15, 0.78, 10, 18]} />
            <meshStandardMaterial color="#b84f51" emissive="#782d2f" emissiveIntensity={0.1} roughness={0.44} />
          </mesh>
        </group>
      ))}

      {[-0.34, 0.34].map((x) => (
        <group key={x} position={[x, -0.78, 0]} rotation={[0, 0, x < 0 ? 0.04 : -0.04]}>
          <mesh castShadow position={[0, -0.78, 0]} receiveShadow>
            <capsuleGeometry args={[0.24, 1.16, 10, 18]} />
            <meshStandardMaterial color="#b14446" emissive="#79292b" emissiveIntensity={0.1} roughness={0.44} />
          </mesh>
          <mesh castShadow position={[0, -1.98, 0]} receiveShadow>
            <capsuleGeometry args={[0.18, 1.02, 10, 18]} />
            <meshStandardMaterial color="#b14446" emissive="#79292b" emissiveIntensity={0.1} roughness={0.44} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
