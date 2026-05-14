import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { GALAXY_CENTER, computeUniverseScaleMetrics } from './lib/universeScale'
import { realisticSolarSceneSettings } from './realisticSolarSystemConfig'

interface CloudData {
  colors: Float32Array
  positions: Float32Array
}

export function SceneAtmosphere() {
  const camera = useThree((state) => state.camera)
  const scene = useThree((state) => state.scene)
  const backgroundRef = useRef(new THREE.Color(realisticSolarSceneSettings.fog.color))
  const fogRef = useRef<THREE.Fog | null>(null)
  const baseColor = useMemo(() => new THREE.Color(realisticSolarSceneSettings.fog.color), [])
  const deepSpaceColor = useMemo(() => new THREE.Color('#02030a'), [])
  const galaxyColor = useMemo(() => new THREE.Color('#010102'), [])

  useEffect(() => {
    const fog = new THREE.Fog(
      realisticSolarSceneSettings.fog.color,
      realisticSolarSceneSettings.fog.near,
      realisticSolarSceneSettings.fog.far,
    )

    fogRef.current = fog
    scene.fog = fog
    scene.background = backgroundRef.current

    return () => {
      scene.background = null
      scene.fog = null
      fogRef.current = null
    }
  }, [scene])

  useFrame(() => {
    const fog = fogRef.current

    if (!fog) {
      return
    }

    const metrics = computeUniverseScaleMetrics(camera.position.length())
    backgroundRef.current
      .copy(baseColor)
      .lerp(deepSpaceColor, metrics.deepSpaceBlend * 0.72)
      .lerp(galaxyColor, metrics.galaxyBlend * 0.82)

    fog.color.copy(backgroundRef.current)
    fog.near = THREE.MathUtils.lerp(
      realisticSolarSceneSettings.fog.near,
      realisticSolarSceneSettings.fog.galaxyNear,
      metrics.deepSpaceBlend,
    )
    fog.far = THREE.MathUtils.lerp(
      realisticSolarSceneSettings.fog.far,
      realisticSolarSceneSettings.fog.galaxyFar,
      Math.max(metrics.deepSpaceBlend, metrics.galaxyBlend),
    )
  })

  return null
}

export function GalaxyEnvironment() {
  const camera = useThree((state) => state.camera)
  const galaxyGroupRef = useRef<THREE.Group>(null)
  const transitionMaterialRef = useRef<THREE.PointsMaterial>(null)
  const armMaterialRef = useRef<THREE.PointsMaterial>(null)
  const dustMaterialRef = useRef<THREE.PointsMaterial>(null)
  const haloMaterialRef = useRef<THREE.PointsMaterial>(null)
  const coreMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const coreGlowMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const coreHaloMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const markerMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const markerPulseMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const referenceTexture = useOptionalTexture('/milky-way-reference.jpg')
  const transitionCloud = useMemo(() => buildDeepSpaceCloud(3600, 540, 2600), [])
  const armCloud = useMemo(
    () =>
      buildGalaxyArmCloud(
        14000,
        realisticSolarSceneSettings.galaxy.radius,
        realisticSolarSceneSettings.galaxy.thickness,
      ),
    [],
  )
  const dustCloud = useMemo(
    () =>
      buildGalaxyDustCloud(
        9200,
        realisticSolarSceneSettings.galaxy.radius,
        realisticSolarSceneSettings.galaxy.thickness,
      ),
    [],
  )
  const haloCloud = useMemo(
    () =>
      buildHaloCloud(
        2600,
        realisticSolarSceneSettings.galaxy.radius * 0.64,
        realisticSolarSceneSettings.galaxy.radius * 1.08,
      ),
    [],
  )
  const hazeOuterMaterial = useMemo(
    () =>
      createGalaxyHazeMaterial({
        colorA: '#6f8fff',
        colorB: '#ffd1a1',
        intensity: 1.15,
        opacity: 0.18,
        planeSoftness: 0.12,
        twist: 18,
      }),
    [],
  )
  const hazeInnerMaterial = useMemo(
    () =>
      createGalaxyHazeMaterial({
        colorA: '#7ba3ff',
        colorB: '#fff0c7',
        intensity: 1.36,
        opacity: 0.24,
        planeSoftness: 0.08,
        twist: 24,
      }),
    [],
  )
  const referenceMaterial = useMemo(
    () => (referenceTexture ? createReferenceProjectionMaterial(referenceTexture) : null),
    [referenceTexture],
  )

  useEffect(() => {
    return () => {
      hazeOuterMaterial.dispose()
      hazeInnerMaterial.dispose()
      referenceMaterial?.dispose()
    }
  }, [hazeInnerMaterial, hazeOuterMaterial, referenceMaterial])

  useFrame((state, delta) => {
    const metrics = computeUniverseScaleMetrics(camera.position.length())
    const galaxyGroup = galaxyGroupRef.current
    const transitionMaterial = transitionMaterialRef.current
    const armMaterial = armMaterialRef.current
    const dustMaterial = dustMaterialRef.current
    const haloMaterial = haloMaterialRef.current
    const coreMaterial = coreMaterialRef.current
    const coreGlowMaterial = coreGlowMaterialRef.current
    const coreHaloMaterial = coreHaloMaterialRef.current
    const markerMaterial = markerMaterialRef.current
    const markerPulseMaterial = markerPulseMaterialRef.current

    if (
      !galaxyGroup ||
      !transitionMaterial ||
      !armMaterial ||
      !dustMaterial ||
      !haloMaterial ||
      !coreMaterial ||
      !coreGlowMaterial ||
      !coreHaloMaterial ||
      !markerMaterial ||
      !markerPulseMaterial
    ) {
      return
    }

    galaxyGroup.visible = metrics.deepSpaceBlend > 0.01 || metrics.galaxyBlend > 0.01
    galaxyGroup.position.copy(GALAXY_CENTER)
    galaxyGroup.rotation.y += delta * 0.005 * (0.14 + metrics.galaxyBlend * 0.42)
    galaxyGroup.scale.setScalar(THREE.MathUtils.lerp(0.84, 1, metrics.galaxyBlend))

    transitionMaterial.opacity =
      THREE.MathUtils.lerp(0.08, 0.34, metrics.deepSpaceBlend) *
      (1 - metrics.fullGalaxyBlend * 0.62)
    transitionMaterial.size = THREE.MathUtils.lerp(8.8, 12.4, metrics.deepSpaceBlend)

    armMaterial.opacity = THREE.MathUtils.lerp(0, 0.92, metrics.galaxyBlend)
    armMaterial.size = THREE.MathUtils.lerp(7.4, 10.4, metrics.fullGalaxyBlend)

    dustMaterial.opacity =
      THREE.MathUtils.lerp(0, 0.3, metrics.galaxyBlend) * (1 - metrics.fullGalaxyBlend * 0.12)
    dustMaterial.size = THREE.MathUtils.lerp(11.6, 14.6, metrics.galaxyBlend)

    haloMaterial.opacity = THREE.MathUtils.lerp(0, 0.3, metrics.galaxyBlend)

    coreHaloMaterial.opacity = THREE.MathUtils.lerp(0, 0.16, metrics.galaxyBlend)
    coreGlowMaterial.opacity = THREE.MathUtils.lerp(0, 0.28, metrics.galaxyBlend)
    coreMaterial.opacity = THREE.MathUtils.lerp(0, 0.38, metrics.galaxyBlend)

    const markerPulse = 1 + Math.sin(state.clock.elapsedTime * 1.9) * 0.12
    markerMaterial.opacity = THREE.MathUtils.lerp(0, 0.84, metrics.galaxyBlend)
    markerPulseMaterial.opacity = THREE.MathUtils.lerp(0, 0.24, metrics.galaxyBlend) * markerPulse

    hazeOuterMaterial.uniforms.uTime.value = state.clock.elapsedTime
    hazeInnerMaterial.uniforms.uTime.value = state.clock.elapsedTime
    hazeOuterMaterial.uniforms.uOpacity.value = 0.16 * metrics.galaxyBlend
    hazeInnerMaterial.uniforms.uOpacity.value = 0.24 * metrics.galaxyBlend

    if (referenceMaterial) {
      referenceMaterial.uniforms.uExposure.value = THREE.MathUtils.lerp(
        1.02,
        1.36,
        metrics.fullGalaxyBlend,
      )
      referenceMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.08, 0.22, metrics.galaxyBlend)
    }
  })

  return (
    <>
      <points renderOrder={-10}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[transitionCloud.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[transitionCloud.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={transitionMaterialRef}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          opacity={0.08}
          size={8.8}
          sizeAttenuation
          toneMapped={false}
          transparent
          vertexColors
        />
      </points>

      <group ref={galaxyGroupRef} visible={false}>
        <group rotation={realisticSolarSceneSettings.galaxy.tilt}>
          <mesh renderOrder={-8} scale={[3350, 260, 2480]}>
            <sphereGeometry args={[1, 72, 72]} />
            <primitive attach="material" object={hazeOuterMaterial} />
          </mesh>

          <mesh renderOrder={-7} rotation={[0, 0.42, 0]} scale={[2160, 180, 1480]}>
            <sphereGeometry args={[1, 72, 72]} />
            <primitive attach="material" object={hazeInnerMaterial} />
          </mesh>

          {referenceMaterial && (
            <mesh renderOrder={-6} rotation={[0, 0.28, 0]} scale={[3140, 228, 2280]}>
              <sphereGeometry args={[1, 72, 72]} />
              <primitive attach="material" object={referenceMaterial} />
            </mesh>
          )}

          <points renderOrder={-5}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[armCloud.positions, 3]} />
              <bufferAttribute attach="attributes-color" args={[armCloud.colors, 3]} />
            </bufferGeometry>
            <pointsMaterial
              ref={armMaterialRef}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              opacity={0}
              size={7.4}
              sizeAttenuation
              toneMapped={false}
              transparent
              vertexColors
            />
          </points>

          <points renderOrder={-4}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[dustCloud.positions, 3]} />
              <bufferAttribute attach="attributes-color" args={[dustCloud.colors, 3]} />
            </bufferGeometry>
            <pointsMaterial
              ref={dustMaterialRef}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              opacity={0}
              size={11.6}
              sizeAttenuation
              toneMapped={false}
              transparent
              vertexColors
            />
          </points>

          <points renderOrder={-3}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[haloCloud.positions, 3]} />
              <bufferAttribute attach="attributes-color" args={[haloCloud.colors, 3]} />
            </bufferGeometry>
            <pointsMaterial
              ref={haloMaterialRef}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              opacity={0}
              size={10.8}
              sizeAttenuation
              toneMapped={false}
              transparent
              vertexColors
            />
          </points>

          <mesh renderOrder={-2} scale={[560, 86, 410]}>
            <sphereGeometry args={[1, 40, 40]} />
            <meshBasicMaterial
              ref={coreHaloMaterialRef}
              blending={THREE.AdditiveBlending}
              color="#fff2cc"
              depthWrite={false}
              opacity={0}
              toneMapped={false}
              transparent
            />
          </mesh>

          <mesh renderOrder={-1} scale={[300, 56, 220]}>
            <sphereGeometry args={[1, 36, 36]} />
            <meshBasicMaterial
              ref={coreGlowMaterialRef}
              blending={THREE.AdditiveBlending}
              color="#ffcb88"
              depthWrite={false}
              opacity={0}
              toneMapped={false}
              transparent
            />
          </mesh>

          <mesh renderOrder={0} scale={[116, 22, 88]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshBasicMaterial
              ref={coreMaterialRef}
              blending={THREE.AdditiveBlending}
              color="#fff7de"
              depthWrite={false}
              opacity={0}
              toneMapped={false}
              transparent
            />
          </mesh>
        </group>
      </group>

      <group position={[0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[3.2, 18, 18]} />
          <meshBasicMaterial
            ref={markerMaterialRef}
            blending={THREE.AdditiveBlending}
            color="#c9e0ff"
            depthWrite={false}
            opacity={0}
            toneMapped={false}
            transparent
          />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[8, 14, 96]} />
          <meshBasicMaterial
            ref={markerPulseMaterialRef}
            blending={THREE.AdditiveBlending}
            color="#9bc5ff"
            depthWrite={false}
            opacity={0}
            toneMapped={false}
            transparent
          />
        </mesh>
      </group>
    </>
  )
}

function buildDeepSpaceCloud(total: number, innerRadius: number, outerRadius: number): CloudData {
  const positions = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  const color = new THREE.Color()

  for (let index = 0; index < total; index += 1) {
    const radius = THREE.MathUtils.lerp(innerRadius, outerRadius, Math.pow(Math.random(), 0.72))
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(THREE.MathUtils.randFloatSpread(2))
    const warmth = Math.pow(Math.random(), 3.1)

    color
      .setHSL(0.59 + THREE.MathUtils.randFloatSpread(0.08), 0.18, 0.56 + Math.random() * 0.16)
      .lerp(new THREE.Color('#ffd3a6'), warmth * 0.32)

    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[index * 3 + 1] = radius * Math.cos(phi)
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  return { colors, positions }
}

function buildGalaxyArmCloud(total: number, radius: number, thickness: number): CloudData {
  const positions = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  const color = new THREE.Color()
  const cool = new THREE.Color('#8caeff')
  const warm = new THREE.Color('#ffd2a4')
  const hot = new THREE.Color('#fff2d3')

  for (let index = 0; index < total; index += 1) {
    const normalizedRadius = Math.pow(Math.random(), 0.54)
    const distance = normalizedRadius * radius
    const arm = index % 4
    const baseAngle = (arm / 4) * Math.PI * 2
    const twist = normalizedRadius * Math.PI * 6.2
    const armJitter = THREE.MathUtils.randFloatSpread(0.68 - normalizedRadius * 0.2)
    const angle = baseAngle + twist + armJitter
    const tangentOffset = THREE.MathUtils.randFloatSpread(radius * 0.022 * (1 - normalizedRadius * 0.4))
    const crossOffset = THREE.MathUtils.randFloatSpread(radius * 0.016 + normalizedRadius * radius * 0.012)
    const planeThickness = THREE.MathUtils.randFloatSpread(
      thickness * (0.42 - normalizedRadius * 0.18) + thickness * 0.12,
    )
    const normalX = Math.cos(angle)
    const normalZ = Math.sin(angle)
    const tangentX = Math.cos(angle + Math.PI / 2)
    const tangentZ = Math.sin(angle + Math.PI / 2)

    positions[index * 3] = normalX * distance + tangentX * tangentOffset + normalX * crossOffset
    positions[index * 3 + 1] = planeThickness
    positions[index * 3 + 2] = normalZ * distance + tangentZ * tangentOffset + normalZ * crossOffset

    const coreMix = 1 - normalizedRadius
    color
      .copy(cool)
      .lerp(warm, coreMix * 0.74 + Math.random() * 0.1)
      .lerp(hot, Math.pow(coreMix, 2.4) * 0.7)

    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  return { colors, positions }
}

function buildGalaxyDustCloud(total: number, radius: number, thickness: number): CloudData {
  const positions = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  const color = new THREE.Color()
  const outerDust = new THREE.Color('#7d97e4')
  const innerDust = new THREE.Color('#ffbe7d')

  for (let index = 0; index < total; index += 1) {
    const normalizedRadius = Math.pow(Math.random(), 0.82)
    const distance = normalizedRadius * radius * 0.88
    const angle = Math.random() * Math.PI * 2 + normalizedRadius * Math.PI * 6.4
    const armWeight = 0.55 + 0.45 * Math.cos(angle * 2 - normalizedRadius * 10.4)
    const spread = radius * 0.05 * armWeight

    positions[index * 3] = Math.cos(angle) * distance + THREE.MathUtils.randFloatSpread(spread)
    positions[index * 3 + 1] = THREE.MathUtils.randFloatSpread(thickness * (0.7 - normalizedRadius * 0.28))
    positions[index * 3 + 2] = Math.sin(angle) * distance + THREE.MathUtils.randFloatSpread(spread)

    color.copy(outerDust).lerp(innerDust, Math.pow(1 - normalizedRadius, 1.5) * 0.92)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  return { colors, positions }
}

function buildHaloCloud(total: number, innerRadius: number, outerRadius: number): CloudData {
  const positions = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  const color = new THREE.Color()

  for (let index = 0; index < total; index += 1) {
    const radius = THREE.MathUtils.lerp(innerRadius, outerRadius, Math.pow(Math.random(), 0.74))
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(THREE.MathUtils.randFloatSpread(2))

    color.setHSL(0.6 + THREE.MathUtils.randFloatSpread(0.04), 0.14, 0.62 + Math.random() * 0.12)
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[index * 3 + 1] = radius * Math.cos(phi) * 0.42
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  return { colors, positions }
}

function createGalaxyHazeMaterial({
  colorA,
  colorB,
  intensity,
  opacity,
  planeSoftness,
  twist,
}: {
  colorA: string
  colorB: string
  intensity: number
  opacity: number
  planeSoftness: number
  twist: number
}) {
  const material = new THREE.ShaderMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fragmentShader: GALAXY_HAZE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uIntensity: { value: intensity },
      uOpacity: { value: opacity },
      uPlaneSoftness: { value: planeSoftness },
      uTime: { value: 0 },
      uTwist: { value: twist },
    },
    vertexShader: GALAXY_HAZE_VERTEX_SHADER,
  })

  material.toneMapped = false

  return material
}

function createReferenceProjectionMaterial(texture: THREE.Texture) {
  const material = new THREE.ShaderMaterial({
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fragmentShader: GALAXY_REFERENCE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uExposure: { value: 1.02 },
      uMap: { value: texture },
      uOpacity: { value: 0.1 },
    },
    vertexShader: GALAXY_REFERENCE_VERTEX_SHADER,
  })

  material.toneMapped = false

  return material
}

function useOptionalTexture(src: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null)
  const textureRef = useRef<THREE.Texture | null>(null)

  useEffect(() => {
    let cancelled = false
    const loader = new THREE.TextureLoader()

    loader.load(
      src,
      (loadedTexture) => {
        loadedTexture.anisotropy = 8
        loadedTexture.colorSpace = THREE.SRGBColorSpace
        loadedTexture.wrapS = THREE.ClampToEdgeWrapping
        loadedTexture.wrapT = THREE.ClampToEdgeWrapping
        loadedTexture.minFilter = THREE.LinearMipMapLinearFilter
        loadedTexture.magFilter = THREE.LinearFilter
        loadedTexture.needsUpdate = true

        if (cancelled) {
          loadedTexture.dispose()
          return
        }

        textureRef.current = loadedTexture
        setTexture(loadedTexture)
      },
      undefined,
      () => {
        if (!cancelled) {
          setTexture(null)
        }
      },
    )

    return () => {
      cancelled = true

      if (textureRef.current) {
        textureRef.current.dispose()
        textureRef.current = null
      }
    }
  }, [src])

  return texture
}

const GALAXY_NOISE_GLSL = `
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 19.19);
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

  for (int index = 0; index < 4; index += 1) {
    value += noise3d(p) * amplitude;
    p = p * 2.02 + vec3(9.1, 4.7, 7.3);
    amplitude *= 0.5;
  }

  return value;
}
`

const GALAXY_HAZE_VERTEX_SHADER = `
varying vec3 vLocalPosition;

void main() {
  vLocalPosition = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const GALAXY_HAZE_FRAGMENT_SHADER = `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uIntensity;
uniform float uOpacity;
uniform float uPlaneSoftness;
uniform float uTime;
uniform float uTwist;

varying vec3 vLocalPosition;

${GALAXY_NOISE_GLSL}

void main() {
  vec2 disc = vLocalPosition.xz;
  float radius = length(disc);
  float plane = 1.0 - smoothstep(uPlaneSoftness, 1.0, abs(vLocalPosition.y));
  float spiralAngle = atan(disc.y, disc.x);
  float spiral = 0.5 + 0.5 * cos(spiralAngle * 2.0 - radius * uTwist + uTime * 0.08);
  float noise = fbm3d(vec3(disc * 2.6, uTime * 0.04));
  float cloud = 1.0 - smoothstep(0.08, 1.02, radius);
  float density = cloud * plane * mix(0.48, 1.0, spiral) * (0.55 + noise * 0.55);
  float alpha = density * uOpacity;
  vec3 color = mix(uColorA, uColorB, smoothstep(0.0, 0.84, 1.0 - radius));

  gl_FragColor = vec4(color * density * uIntensity, alpha);
}
`

const GALAXY_REFERENCE_VERTEX_SHADER = `
varying vec3 vLocalPosition;

void main() {
  vLocalPosition = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const GALAXY_REFERENCE_FRAGMENT_SHADER = `
uniform float uExposure;
uniform sampler2D uMap;
uniform float uOpacity;

varying vec3 vLocalPosition;

void main() {
  vec2 uv = vLocalPosition.xz * 0.5 + 0.5;
  vec4 tex = texture2D(uMap, uv);
  float radial = 1.0 - smoothstep(0.62, 1.02, length(vLocalPosition.xz));
  float plane = 1.0 - smoothstep(0.16, 0.94, abs(vLocalPosition.y));
  float luminance = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));
  float alpha = smoothstep(0.06, 0.76, luminance) * radial * plane * uOpacity;
  vec3 color = tex.rgb * (0.42 + luminance * 0.96) * uExposure;

  gl_FragColor = vec4(color, alpha);
}
`
