import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { computeUniverseScaleMetrics } from './lib/universeScale'

export function StarField() {
  const nearGroupRef = useRef<THREE.Group>(null)
  const farGroupRef = useRef<THREE.Group>(null)
  const nearMaterialRef = useRef<THREE.PointsMaterial>(null)
  const farMaterialRef = useRef<THREE.PointsMaterial>(null)
  const nearCloud = useMemo(() => buildStarCloud(2800, 150, 880), [])
  const farCloud = useMemo(() => buildStarCloud(5200, 960, 2400), [])

  useFrame((state, delta) => {
    const nearGroup = nearGroupRef.current
    const farGroup = farGroupRef.current
    const nearMaterial = nearMaterialRef.current
    const farMaterial = farMaterialRef.current

    if (!nearGroup || !farGroup || !nearMaterial || !farMaterial) {
      return
    }

    const metrics = computeUniverseScaleMetrics(state.camera.position.length())

    nearGroup.position.copy(state.camera.position)
    nearGroup.rotation.y += delta * 0.0014
    nearGroup.rotation.z = Math.sin(state.clock.elapsedTime * 0.018) * 0.018

    farGroup.position.copy(state.camera.position).multiplyScalar(0.9)
    farGroup.rotation.y -= delta * 0.00045
    farGroup.rotation.x = Math.cos(state.clock.elapsedTime * 0.01) * 0.02

    nearMaterial.opacity = THREE.MathUtils.lerp(0.86, 0.38, metrics.galaxyBlend)
    farMaterial.opacity = THREE.MathUtils.lerp(0.42, 0.64, metrics.deepSpaceBlend)
  })

  return (
    <>
      <group ref={farGroupRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[farCloud.positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[farCloud.colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            ref={farMaterialRef}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            opacity={0.42}
            size={1.45}
            sizeAttenuation
            toneMapped={false}
            transparent
            vertexColors
          />
        </points>
      </group>

      <group ref={nearGroupRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[nearCloud.positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[nearCloud.colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            ref={nearMaterialRef}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            opacity={0.86}
            size={1.15}
            sizeAttenuation
            toneMapped={false}
            transparent
            vertexColors
          />
        </points>
      </group>
    </>
  )
}

function buildStarCloud(total: number, innerRadius: number, outerRadius: number) {
  const positions = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  const color = new THREE.Color()

  for (let index = 0; index < total; index += 1) {
    const radius = THREE.MathUtils.lerp(innerRadius, outerRadius, Math.pow(Math.random(), 0.56))
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(THREE.MathUtils.randFloatSpread(2))
    const warmth = Math.pow(Math.random(), 2.2)

    color
      .setHSL(0.58 + THREE.MathUtils.randFloatSpread(0.08), 0.26, 0.7 + Math.random() * 0.18)
      .lerp(new THREE.Color('#ffe0b0'), warmth * 0.42)

    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[index * 3 + 1] = radius * Math.cos(phi)
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  return { colors, positions }
}
