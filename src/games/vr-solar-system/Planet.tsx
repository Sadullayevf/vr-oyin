import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { SolarSystemPlanet } from '../../data/solarSystemPlanets'
import { getRealisticPlanetSceneConfig } from './realisticSolarSystemConfig'

interface PlanetProps {
  focusedBodyId: string | null
  freezeOrbit: boolean
  overviewMode: boolean
  planet: SolarSystemPlanet
  selected: boolean
  selectedMoonId: string | null
  onBodyPositionChange: (bodyId: string, position: THREE.Vector3) => void
  onSelectBody: (bodyId: string) => void
}

export function Planet({
  focusedBodyId,
  freezeOrbit,
  overviewMode,
  planet,
  selected,
  selectedMoonId,
  onBodyPositionChange,
  onSelectBody,
}: PlanetProps) {
  const orbitRef = useRef<THREE.Group>(null)
  const planetGroupRef = useRef<THREE.Group>(null)
  const surfaceRef = useRef<THREE.Mesh>(null)
  const orbitAngleRef = useRef(planet.initialAngle)
  const worldPosition = useMemo(() => new THREE.Vector3(), [])
  const [hovered, setHovered] = useState(false)
  const sceneConfig = getRealisticPlanetSceneConfig(planet.id)
  const textureSources = useMemo(() => {
    const sources = [sceneConfig.textureSrc]

    if (sceneConfig.ring) {
      sources.push(sceneConfig.ring.textureSrc)
    }

    if (sceneConfig.moonTextureSrc) {
      sources.push(sceneConfig.moonTextureSrc)
    }

    return sources
  }, [sceneConfig])
  const loadedTextures = useTexture(textureSources)
  const surfaceTexture = loadedTextures[0]
  const ringTexture = sceneConfig.ring ? loadedTextures[1] : undefined
  const moonTexture = sceneConfig.moonTextureSrc
    ? loadedTextures[sceneConfig.ring ? 2 : 1]
    : undefined

  useEffect(() => {
    for (const texture of [surfaceTexture, ringTexture, moonTexture]) {
      if (!texture) {
        continue
      }

      texture.anisotropy = 8
      texture.colorSpace = THREE.SRGBColorSpace
      texture.needsUpdate = true
    }
  }, [moonTexture, ringTexture, surfaceTexture])

  useFrame((state, delta) => {
    const orbit = orbitRef.current
    const planetGroup = planetGroupRef.current
    const surface = surfaceRef.current

    if (!orbit || !planetGroup || !surface) {
      return
    }

    if (!freezeOrbit && !(selected && !overviewMode)) {
      orbitAngleRef.current += planet.orbitSpeed * delta
    }

    orbit.rotation.y = orbitAngleRef.current
    planetGroup.rotation.z = planet.tilt
    surface.rotation.y += planet.rotationSpeed * delta

    const pulse = selected ? 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.016 : hovered ? 1.01 : 1
    surface.scale.setScalar(pulse)

    planetGroup.getWorldPosition(worldPosition)
    onBodyPositionChange(planet.id, worldPosition)
  })

  const haloOpacity = selected ? 0.22 : hovered ? 0.1 : 0
  const atmosphereOpacity = selected ? 0.16 : hovered ? 0.08 : 0.04
  const isSelectedOrHovered = selected || hovered

  return (
    <group ref={orbitRef}>
      <group ref={planetGroupRef} position={[planet.orbitRadius, 0, 0]}>
        <mesh
          ref={surfaceRef}
          onClick={(event) => {
            event.stopPropagation()
            onSelectBody(planet.id)
          }}
          onPointerOut={() => setHovered(false)}
          onPointerOver={(event) => {
            event.stopPropagation()
            setHovered(true)
          }}
          pointerEventsType={{ deny: 'grab' }}
        >
          <sphereGeometry args={[planet.radiusScale, 64, 64]} />
          <meshStandardMaterial
            emissive={planet.visual.emissiveColor ?? '#101010'}
            emissiveIntensity={isSelectedOrHovered ? 0.12 : 0.04}
            map={surfaceTexture}
            metalness={0.04}
            roughness={planet.type === 'rocky' ? 0.92 : 0.82}
          />
        </mesh>

        <mesh
          onClick={(event) => {
            event.stopPropagation()
            onSelectBody(planet.id)
          }}
          pointerEventsType={{ deny: 'grab' }}
        >
          <sphereGeometry args={[planet.radiusScale * 1.26, 28, 28]} />
          <meshBasicMaterial depthWrite={false} opacity={0} transparent />
        </mesh>

        {planet.visual.atmosphereColor && (
          <mesh scale={1.03}>
            <sphereGeometry args={[planet.radiusScale, 40, 40]} />
            <meshBasicMaterial
              blending={THREE.AdditiveBlending}
              color={planet.visual.atmosphereColor}
              depthWrite={false}
              opacity={atmosphereOpacity}
              transparent
            />
          </mesh>
        )}

        {planet.ring && ringTexture && (
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh rotation={[0, 0, 0.18]}>
              <ringGeometry args={[planet.ring.innerRadius, planet.ring.outerRadius, 180]} />
              <meshBasicMaterial
                alphaMap={ringTexture}
                map={ringTexture}
                opacity={planet.ring.opacity}
                side={THREE.DoubleSide}
                transparent
              />
            </mesh>
          </group>
        )}

        {planet.moons?.map((moon) => (
          <MoonObject
            focused={selectedMoonId === moon.id}
            freezeOrbit={focusedBodyId === moon.id}
            key={moon.id}
            moon={moon}
            onBodyPositionChange={onBodyPositionChange}
            onSelectBody={onSelectBody}
            texture={moonTexture}
          />
        ))}

        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[planet.radiusScale * 1.36, planet.radiusScale * 1.5, 96]} />
          <meshBasicMaterial color={planet.visual.accentColor} opacity={haloOpacity} transparent />
        </mesh>
      </group>
    </group>
  )
}

function MoonObject({
  focused,
  freezeOrbit,
  moon,
  onBodyPositionChange,
  onSelectBody,
  texture,
}: {
  focused: boolean
  freezeOrbit: boolean
  moon: NonNullable<SolarSystemPlanet['moons']>[number]
  onBodyPositionChange: (bodyId: string, position: THREE.Vector3) => void
  onSelectBody: (bodyId: string) => void
  texture?: THREE.Texture
}) {
  const pivotRef = useRef<THREE.Group>(null)
  const moonMeshRef = useRef<THREE.Mesh>(null)
  const angleRef = useRef(Math.PI * 0.33)
  const worldPosition = useMemo(() => new THREE.Vector3(), [])
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (!texture) {
      return
    }

    texture.anisotropy = 8
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true
  }, [texture])

  useFrame((state, delta) => {
    const pivot = pivotRef.current
    const moonMesh = moonMeshRef.current

    if (!pivot || !moonMesh) {
      return
    }

    if (!freezeOrbit) {
      angleRef.current += moon.orbitSpeed * delta
    }

    pivot.rotation.y = angleRef.current
    moonMesh.rotation.y += delta * 0.18
    moonMesh.getWorldPosition(worldPosition)
    onBodyPositionChange(moon.id, worldPosition)

    const pulse = focused ? 1 + Math.sin(state.clock.elapsedTime * 4.4) * 0.03 : hovered ? 1.05 : 1
    moonMesh.scale.setScalar(pulse)
  })

  const haloOpacity = focused ? 0.26 : hovered ? 0.12 : 0

  return (
    <group ref={pivotRef}>
      <mesh
        ref={moonMeshRef}
        onClick={(event) => {
          event.stopPropagation()
          onSelectBody(moon.id)
        }}
        onPointerOut={() => setHovered(false)}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        position={[moon.orbitRadius, 0, 0]}
      >
        <sphereGeometry args={[moon.size, 28, 28]} />
        <meshStandardMaterial
          color={texture ? '#ffffff' : moon.color}
          emissive="#a8b6d6"
          emissiveIntensity={focused || hovered ? 0.08 : 0.04}
          map={texture}
          roughness={0.96}
        />
      </mesh>

      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onSelectBody(moon.id)
        }}
        position={[moon.orbitRadius, 0, 0]}
      >
        <sphereGeometry args={[moon.size * 1.95, 20, 20]} />
        <meshBasicMaterial depthWrite={false} opacity={0} transparent />
      </mesh>

      <mesh position={[moon.orbitRadius, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[moon.size * 1.7, moon.size * 1.92, 64]} />
        <meshBasicMaterial color="#cfdcff" opacity={haloOpacity} transparent />
      </mesh>
    </group>
  )
}
