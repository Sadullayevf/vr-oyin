import { useTexture } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { realisticSolarSceneSettings } from './realisticSolarSystemConfig'

interface SunProps {
  boosted: boolean
  onToggleBoost: () => void
}

interface CoronaMaterialOptions {
  colorA: string
  colorB: string
  colorHot: string
  displacement: number
  fresnelPower: number
  intensity: number
  noiseScale: number
  opacity: number
  plumeBias: number
  side: THREE.Side
  timeScale: number
}

export function Sun({ boosted, onToggleBoost }: SunProps) {
  const coreRef = useRef<THREE.Mesh>(null)
  const detailShellRef = useRef<THREE.Mesh>(null)
  const innerPlasmaRef = useRef<THREE.Mesh>(null)
  const coronaBackRef = useRef<THREE.Mesh>(null)
  const coronaFrontRef = useRef<THREE.Mesh>(null)
  const interactionRef = useRef<THREE.Mesh>(null)
  const coreMaterialRef = useRef<THREE.MeshStandardMaterial>(null)
  const detailMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const keyLightRef = useRef<THREE.PointLight>(null)
  const fillLightRef = useRef<THREE.PointLight>(null)
  const spreadLightRef = useRef<THREE.PointLight>(null)
  const texture = useTexture(realisticSolarSceneSettings.sun.textureSrc)
  const [hovered, setHovered] = useState(false)

  const detailTexture = useMemo(() => texture.clone(), [texture])
  const innerPlasmaMaterial = useMemo(
    () =>
      createCoronaMaterial({
        colorA: '#ff5812',
        colorB: '#ffb431',
        colorHot: '#fff1ab',
        displacement: 0.64,
        fresnelPower: 1.9,
        intensity: 1.02,
        noiseScale: 5.2,
        opacity: 0.24,
        plumeBias: 0.2,
        side: THREE.FrontSide,
        timeScale: 0.9,
      }),
    [],
  )
  const coronaBackMaterial = useMemo(
    () =>
      createCoronaMaterial({
        colorA: '#ff3e0d',
        colorB: '#ff9d1b',
        colorHot: '#ffd66e',
        displacement: 1.5,
        fresnelPower: 2.7,
        intensity: 1.38,
        noiseScale: 4.0,
        opacity: 0.4,
        plumeBias: 0.09,
        side: THREE.BackSide,
        timeScale: 0.82,
      }),
    [],
  )
  const coronaFrontMaterial = useMemo(
    () =>
      createCoronaMaterial({
        colorA: '#ff4e11',
        colorB: '#ffc83c',
        colorHot: '#fff4c1',
        displacement: 1.12,
        fresnelPower: 3.0,
        intensity: 1.56,
        noiseScale: 6.2,
        opacity: 0.28,
        plumeBias: 0.22,
        side: THREE.FrontSide,
        timeScale: 1.12,
      }),
    [],
  )

  useEffect(() => {
    for (const currentTexture of [texture, detailTexture]) {
      currentTexture.anisotropy = 8
      currentTexture.wrapS = THREE.RepeatWrapping
      currentTexture.wrapT = THREE.RepeatWrapping
      currentTexture.colorSpace = THREE.SRGBColorSpace
      currentTexture.needsUpdate = true
    }

    return () => {
      detailTexture.dispose()
    }
  }, [detailTexture, texture])

  useEffect(() => {
    return () => {
      innerPlasmaMaterial.dispose()
      coronaBackMaterial.dispose()
      coronaFrontMaterial.dispose()
    }
  }, [coronaBackMaterial, coronaFrontMaterial, innerPlasmaMaterial])

  useFrame((state, delta) => {
    const core = coreRef.current
    const detailShell = detailShellRef.current
    const innerPlasma = innerPlasmaRef.current
    const coronaBack = coronaBackRef.current
    const coronaFront = coronaFrontRef.current
    const interaction = interactionRef.current
    const coreMaterial = coreMaterialRef.current
    const detailMaterial = detailMaterialRef.current
    const keyLight = keyLightRef.current
    const fillLight = fillLightRef.current
    const spreadLight = spreadLightRef.current

    if (
      !core ||
      !detailShell ||
      !innerPlasma ||
      !coronaBack ||
      !coronaFront ||
      !interaction ||
      !coreMaterial ||
      !detailMaterial ||
      !keyLight ||
      !fillLight ||
      !spreadLight
    ) {
      return
    }

    const hoverBoost = hovered ? 0.22 : 0
    const boostLevel = boosted ? 1 : hoverBoost
    const elapsedTime = state.clock.elapsedTime
    const pulse = 1 + Math.sin(elapsedTime * 1.45) * (0.018 + boostLevel * 0.012)
    const coronaPulse = 1 + Math.sin(elapsedTime * 1.92) * (0.024 + boostLevel * 0.022)

    core.rotation.y += delta * 0.038
    core.rotation.z += delta * 0.007
    detailShell.rotation.y -= delta * 0.062
    detailShell.rotation.z += delta * 0.016
    innerPlasma.rotation.y -= delta * 0.022
    innerPlasma.rotation.z += delta * 0.011
    coronaBack.rotation.y += delta * 0.016
    coronaBack.rotation.z -= delta * 0.01
    coronaFront.rotation.y -= delta * 0.02
    coronaFront.rotation.x += delta * 0.008

    core.scale.setScalar(pulse)
    detailShell.scale.setScalar(1.018 * (1 + Math.sin(elapsedTime * 1.3) * 0.006))
    innerPlasma.scale.setScalar(1.038 * coronaPulse)
    coronaBack.scale.setScalar(1.11 * (1 + Math.sin(elapsedTime * 1.08) * 0.018 + boostLevel * 0.018))
    coronaFront.scale.setScalar(1.145 * (1 + Math.cos(elapsedTime * 1.26) * 0.016 + boostLevel * 0.022))
    interaction.scale.setScalar(1.3)

    detailTexture.offset.x = (detailTexture.offset.x + delta * 0.006) % 1
    detailTexture.offset.y = (detailTexture.offset.y - delta * 0.004) % 1
    detailTexture.rotation += delta * 0.003

    coreMaterial.emissiveIntensity = THREE.MathUtils.damp(
      coreMaterial.emissiveIntensity,
      1.6 + boostLevel * 0.9,
      4,
      delta,
    )
    detailMaterial.opacity = THREE.MathUtils.damp(
      detailMaterial.opacity,
      0.24 + boostLevel * 0.12,
      4,
      delta,
    )

    innerPlasmaMaterial.uniforms.uTime.value = elapsedTime
    innerPlasmaMaterial.uniforms.uBoost.value = boostLevel
    coronaBackMaterial.uniforms.uTime.value = elapsedTime
    coronaBackMaterial.uniforms.uBoost.value = boostLevel
    coronaFrontMaterial.uniforms.uTime.value = elapsedTime
    coronaFrontMaterial.uniforms.uBoost.value = boostLevel

    keyLight.intensity = THREE.MathUtils.damp(
      keyLight.intensity,
      4.2 + boostLevel * 3.2,
      3.4,
      delta,
    )
    keyLight.distance = THREE.MathUtils.damp(keyLight.distance, 470 + boostLevel * 180, 2.8, delta)

    fillLight.intensity = THREE.MathUtils.damp(
      fillLight.intensity,
      2.8 + boostLevel * 2.1,
      3.4,
      delta,
    )
    fillLight.distance = THREE.MathUtils.damp(fillLight.distance, 340 + boostLevel * 130, 2.8, delta)

    spreadLight.intensity = THREE.MathUtils.damp(
      spreadLight.intensity,
      1.1 + boostLevel * 1.8,
      3.4,
      delta,
    )
    spreadLight.distance = THREE.MathUtils.damp(spreadLight.distance, 620 + boostLevel * 190, 2.8, delta)
  })

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(true)
  }

  const handlePointerOut = () => {
    setHovered(false)
  }

  const handleToggle = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onToggleBoost()
  }

  return (
    <group>
      <pointLight ref={keyLightRef} color="#ffd079" distance={470} intensity={4.2} position={[0, 0, 0]} />
      <pointLight ref={fillLightRef} color="#ff8d2b" distance={340} intensity={2.8} position={[0, 0, 0]} />
      <pointLight ref={spreadLightRef} color="#ffcf88" distance={620} intensity={1.1} position={[0, 0, 0]} />

      <mesh ref={coreRef} renderOrder={1}>
        <sphereGeometry args={[realisticSolarSceneSettings.sun.radius, 96, 96]} />
        <meshStandardMaterial
          ref={coreMaterialRef}
          emissive="#ff7f10"
          emissiveIntensity={1.6}
          emissiveMap={texture}
          map={texture}
          metalness={0.01}
          roughness={0.72}
        />
      </mesh>

      <mesh ref={detailShellRef} renderOrder={2}>
        <sphereGeometry args={[realisticSolarSceneSettings.sun.radius * 1.004, 96, 96]} />
        <meshBasicMaterial
          ref={detailMaterialRef}
          blending={THREE.AdditiveBlending}
          color="#ffb743"
          depthWrite={false}
          map={detailTexture}
          opacity={0.24}
          transparent
        />
      </mesh>

      <mesh ref={innerPlasmaRef} renderOrder={3}>
        <sphereGeometry args={[realisticSolarSceneSettings.sun.radius, 88, 88]} />
        <primitive attach="material" object={innerPlasmaMaterial} />
      </mesh>

      <mesh ref={coronaBackRef} renderOrder={4}>
        <sphereGeometry args={[realisticSolarSceneSettings.sun.radius, 88, 88]} />
        <primitive attach="material" object={coronaBackMaterial} />
      </mesh>

      <mesh ref={coronaFrontRef} renderOrder={5}>
        <sphereGeometry args={[realisticSolarSceneSettings.sun.radius, 88, 88]} />
        <primitive attach="material" object={coronaFrontMaterial} />
      </mesh>

      <mesh
        ref={interactionRef}
        onClick={handleToggle}
        onPointerOut={handlePointerOut}
        onPointerOver={handlePointerOver}
      >
        <sphereGeometry args={[realisticSolarSceneSettings.sun.radius * 1.3, 40, 40]} />
        <meshBasicMaterial depthWrite={false} opacity={0} transparent />
      </mesh>
    </group>
  )
}

function createCoronaMaterial({
  colorA,
  colorB,
  colorHot,
  displacement,
  fresnelPower,
  intensity,
  noiseScale,
  opacity,
  plumeBias,
  side,
  timeScale,
}: CoronaMaterialOptions) {
  const material = new THREE.ShaderMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fragmentShader: SUN_CORONA_FRAGMENT_SHADER,
    side,
    transparent: true,
    uniforms: {
      uBoost: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uColorHot: { value: new THREE.Color(colorHot) },
      uDisplacement: { value: displacement },
      uFresnelPower: { value: fresnelPower },
      uIntensity: { value: intensity },
      uNoiseScale: { value: noiseScale },
      uOpacity: { value: opacity },
      uPlumeBias: { value: plumeBias },
      uTime: { value: 0 },
      uTimeScale: { value: timeScale },
    },
    vertexShader: SUN_CORONA_VERTEX_SHADER,
  })

  material.toneMapped = false

  return material
}

const SUN_NOISE_GLSL = `
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3d(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);

  return mix(nxy0, nxy1, f.z);
}

float fbm3d(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;

  for (int index = 0; index < 5; index += 1) {
    value += noise3d(p) * amplitude;
    p = p * 2.03 + vec3(17.1, 9.2, 13.7);
    amplitude *= 0.5;
  }

  return value;
}
`

const SUN_CORONA_VERTEX_SHADER = `
uniform float uDisplacement;
uniform float uNoiseScale;
uniform float uPlumeBias;
uniform float uTime;
uniform float uTimeScale;

varying float vPlasma;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

${SUN_NOISE_GLSL}

void main() {
  vec3 sphere = normalize(position);
  float time = uTime * uTimeScale;

  float n1 = fbm3d(sphere * uNoiseScale + vec3(time * 0.18, -time * 0.09, time * 0.13));
  float n2 = fbm3d(sphere * (uNoiseScale * 1.9) + vec3(-time * 0.26, time * 0.17, 2.4));
  float n3 = fbm3d(sphere * (uNoiseScale * 3.2) - vec3(0.0, time * 0.31, time * 0.21));

  float plume = max(n1 * 0.58 + n2 * 0.28 + n3 * 0.14 - uPlumeBias, 0.0);
  plume = pow(plume * 1.35, 2.0);

  vec3 displaced = position + normal * plume * uDisplacement;
  vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);

  vWorldPosition = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vPlasma = plume;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`

const SUN_CORONA_FRAGMENT_SHADER = `
uniform float uBoost;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorHot;
uniform float uFresnelPower;
uniform float uIntensity;
uniform float uNoiseScale;
uniform float uOpacity;
uniform float uTime;
uniform float uTimeScale;
uniform vec3 cameraPosition;

varying float vPlasma;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

${SUN_NOISE_GLSL}

void main() {
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), uFresnelPower);
  float time = uTime * uTimeScale;
  float flicker = fbm3d(normal * (uNoiseScale * 1.4) + vec3(time * 0.26, -time * 0.18, time * 0.12));
  float prominences = smoothstep(0.12, 1.0, vPlasma + flicker * 0.34);
  float glow = fresnel * (0.52 + prominences * 1.45);
  float alpha = smoothstep(0.12, 1.45, glow) * uOpacity;

  vec3 color = mix(uColorA, uColorB, clamp(prominences + fresnel * 0.42, 0.0, 1.0));
  color += uColorHot * pow(prominences, 3.0) * (0.52 + uBoost * 0.24);

  gl_FragColor = vec4(color * glow * uIntensity, alpha);
}
`
