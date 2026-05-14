import { Canvas, useFrame } from '@react-three/fiber'
import { XR, createXRStore, useXR } from '@react-three/xr'
import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type {
  SolarOverviewPerspective,
  SolarSystemBody,
  SolarSystemPlanetBody,
  SolarSystemView,
} from './hooks/useSolarSystemState'
import { GalaxyEnvironment, SceneAtmosphere } from './GalaxyEnvironment'
import { OrbitRing } from './OrbitRing'
import { Planet } from './Planet'
import { SolarSystemCameraController } from './SolarSystemCameraController'
import type { UniverseScaleMetrics } from './lib/universeScale'
import { realisticSolarSceneSettings } from './realisticSolarSystemConfig'
import { StarField } from './StarField'
import { Sun } from './Sun'

interface SolarSystemSceneProps {
  areOrbitLinesVisible: boolean
  cameraResetVersion: number
  isSunBoosted: boolean
  overviewPerspective: SolarOverviewPerspective
  planets: SolarSystemPlanetBody[]
  selectedBody: SolarSystemBody | null
  selectedBodyId: string | null
  selectedMoonId: string | null
  selectedPlanetId: string | null
  store: ReturnType<typeof createXRStore>
  view: SolarSystemView
  onCameraMetricsChange: (metrics: UniverseScaleMetrics) => void
  onSelectBody: (bodyId: string) => void
  onSessionStateChange: (active: boolean) => void
  onToggleSunBoost: () => void
}

export function SolarSystemScene({
  areOrbitLinesVisible,
  cameraResetVersion,
  isSunBoosted,
  overviewPerspective,
  planets,
  selectedBody,
  selectedBodyId,
  selectedMoonId,
  selectedPlanetId,
  store,
  view,
  onCameraMetricsChange,
  onSelectBody,
  onSessionStateChange,
  onToggleSunBoost,
}: SolarSystemSceneProps) {
  const bodyPositionsRef = useRef<Record<string, THREE.Vector3>>({})

  const fallbackBodyPositions = useMemo(() => {
    const positions: Record<string, THREE.Vector3> = {}

    for (const planet of planets) {
      const planetPosition = new THREE.Vector3(
        Math.cos(planet.initialAngle) * planet.orbitRadius,
        0,
        Math.sin(planet.initialAngle) * planet.orbitRadius,
      )

      positions[planet.id] = planetPosition

      for (const moon of planet.moons ?? []) {
        positions[moon.id] = planetPosition.clone().add(new THREE.Vector3(moon.orbitRadius, 0, 0))
      }
    }

    return positions
  }, [planets])

  const handleBodyPosition = useCallback((bodyId: string, position: THREE.Vector3) => {
    const existing = bodyPositionsRef.current[bodyId]

    if (existing) {
      existing.copy(position)
      return
    }

    bodyPositionsRef.current[bodyId] = position.clone()
  }, [])

  const getBodyPosition = useCallback(
    (bodyId: string) => {
      const existing = bodyPositionsRef.current[bodyId]

      if (existing) {
        return existing.clone()
      }

      const fallback = fallbackBodyPositions[bodyId]

      return fallback ? fallback.clone() : null
    },
    [fallbackBodyPositions],
  )

  return (
    <div className="game-canvas">
      <Canvas
        camera={realisticSolarSceneSettings.camera}
        dpr={[1, 1.5]}
        gl={{ antialias: true, logarithmicDepthBuffer: true }}
      >
        <XR store={store}>
          <SessionBridge onSessionStateChange={onSessionStateChange} />
          <SceneAtmosphere />
          <SolarSystemCameraController
            cameraResetVersion={cameraResetVersion}
            getBodyPosition={getBodyPosition}
            onCameraMetricsChange={onCameraMetricsChange}
            overviewPerspective={overviewPerspective}
            selectedBody={selectedBody}
            view={view}
          />

          <Suspense fallback={null}>
            <StarField />
            <GalaxyEnvironment />
            <SolarLights boosted={isSunBoosted} />
            <Sun boosted={isSunBoosted} onToggleBoost={onToggleSunBoost} />

            {areOrbitLinesVisible &&
              planets.map((planet) => (
                <OrbitRing
                  color={planet.visual.accentColor}
                  faded={planet.isBonusObject}
                  highlighted={selectedPlanetId === planet.id}
                  key={`orbit-${planet.id}`}
                  radius={planet.orbitRadius}
                />
              ))}

            {planets.map((planet) => (
              <Planet
                focusedBodyId={selectedBodyId}
                freezeOrbit={view === 'focus' && selectedPlanetId === planet.id}
                key={planet.id}
                onBodyPositionChange={handleBodyPosition}
                onSelectBody={onSelectBody}
                overviewMode={view === 'overview'}
                planet={planet}
                selected={selectedBodyId === planet.id}
                selectedMoonId={selectedMoonId}
              />
            ))}
          </Suspense>
        </XR>
      </Canvas>
    </div>
  )
}

function SessionBridge({
  onSessionStateChange,
}: {
  onSessionStateChange: (active: boolean) => void
}) {
  const session = useXR((state) => state.session)

  useEffect(() => {
    onSessionStateChange(Boolean(session))
  }, [onSessionStateChange, session])

  useEffect(() => {
    return () => {
      onSessionStateChange(false)
    }
  }, [onSessionStateChange])

  return null
}

function SolarLights({ boosted }: { boosted: boolean }) {
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const hemisphereRef = useRef<THREE.HemisphereLight>(null)

  useFrameSafe((delta) => {
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        boosted ? 0.3 : 0.22,
        4,
        delta,
      )
    }

    if (hemisphereRef.current) {
      hemisphereRef.current.intensity = THREE.MathUtils.damp(
        hemisphereRef.current.intensity,
        boosted ? 0.26 : 0.18,
        4,
        delta,
      )
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.22} />
      <hemisphereLight ref={hemisphereRef} args={['#7a97bf', '#01040b', 0.18]} />
    </>
  )
}

function useFrameSafe(callback: (delta: number) => void) {
  const callbackRef = useRef(callback)

  callbackRef.current = callback

  useFrame((_, delta) => {
    callbackRef.current(delta)
  })
}
