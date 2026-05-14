import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { XROrigin, useXR } from '@react-three/xr'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type {
  SolarOverviewPerspective,
  SolarSystemBody,
  SolarSystemMoonBody,
  SolarSystemView,
} from './hooks/useSolarSystemState'
import {
  computeDampFactor,
  createOverviewPose,
  createPlanetPose,
  createTopOverviewPose,
  isPoseSettled,
  type CameraPose,
} from './lib/cameraFlight'
import {
  GALAXY_CENTER,
  computeUniverseScaleMetrics,
  type UniverseScaleMetrics,
} from './lib/universeScale'
import { realisticSolarSceneSettings } from './realisticSolarSystemConfig'

interface SolarSystemCameraControllerProps {
  cameraResetVersion: number
  getBodyPosition: (bodyId: string) => THREE.Vector3 | null
  onCameraMetricsChange: (metrics: UniverseScaleMetrics) => void
  overviewPerspective: SolarOverviewPerspective
  selectedBody: SolarSystemBody | null
  view: SolarSystemView
}

const MOVEMENT_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ShiftLeft',
  'ShiftRight',
  'Space',
  'KeyC',
])

const ORIGIN = new THREE.Vector3(0, 0, 0)

interface FlightTempStore {
  correction: THREE.Vector3
  desiredTarget: THREE.Vector3
  forward: THREE.Vector3
  movement: THREE.Vector3
  offsetFromBody: THREE.Vector3
  parentTarget: THREE.Vector3
  right: THREE.Vector3
  sunNormal: THREE.Vector3
  target: THREE.Vector3
  targetShift: THREE.Vector3
  up: THREE.Vector3
}

export function SolarSystemCameraController({
  cameraResetVersion,
  getBodyPosition,
  onCameraMetricsChange,
  overviewPerspective,
  selectedBody,
  view,
}: SolarSystemCameraControllerProps) {
  const session = useXR((state) => state.session)
  const camera = useThree((state) => state.camera)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const xrRigRef = useRef<THREE.Group>(null)
  const keyStateRef = useRef<Record<string, boolean>>({})
  const metricsCallbackRef = useRef(onCameraMetricsChange)
  const metricsSnapshotRef = useRef<{
    metrics: UniverseScaleMetrics
    timestamp: number
  } | null>(null)
  const overviewPose = useMemo(() => createOverviewPose(), [])
  const topOverviewPose = useMemo(() => createTopOverviewPose(), [])
  const desiredPoseRef = useRef(createOverviewPose())
  const isTransitioningRef = useRef(true)
  const tempStore = useMemo<FlightTempStore>(
    () => ({
      correction: new THREE.Vector3(),
      desiredTarget: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      movement: new THREE.Vector3(),
      offsetFromBody: new THREE.Vector3(),
      parentTarget: new THREE.Vector3(),
      right: new THREE.Vector3(),
      sunNormal: new THREE.Vector3(),
      target: new THREE.Vector3(),
      targetShift: new THREE.Vector3(),
      up: new THREE.Vector3(0, 1, 0),
    }),
    [],
  )
  const isTopDownOverview = view === 'overview' && overviewPerspective === 'top'

  metricsCallbackRef.current = onCameraMetricsChange

  useEffect(() => {
    let nextPose = overviewPerspective === 'top' ? topOverviewPose : overviewPose

    if (view === 'focus' && selectedBody) {
      const selectedPosition = getBodyPosition(selectedBody.id)

      if (selectedPosition) {
        nextPose = createPlanetPose(
          selectedPosition,
          selectedBody.focusDistance,
          selectedBody.orbitRadius,
          selectedBody.radiusScale,
        )
      }
    }

    desiredPoseRef.current = clonePose(nextPose)
    isTransitioningRef.current = true
  }, [
    cameraResetVersion,
    getBodyPosition,
    overviewPerspective,
    overviewPose,
    selectedBody,
    topOverviewPose,
    view,
  ])

  useEffect(() => {
    if (session) {
      keyStateRef.current = {}
    }
  }, [session])

  useEffect(() => {
    const setKeyState = (pressed: boolean) => (event: KeyboardEvent) => {
      if (!MOVEMENT_KEYS.has(event.code) || isTextInput(event.target)) {
        return
      }

      keyStateRef.current[event.code] = pressed
      event.preventDefault()
    }

    const handleBlur = () => {
      keyStateRef.current = {}
    }

    const handleKeyDown = setKeyState(true)
    const handleKeyUp = setKeyState(false)

    window.addEventListener('blur', handleBlur)
    window.addEventListener('keydown', handleKeyDown, { passive: false })
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useFrame((_, delta) => {
    const desiredPose = desiredPoseRef.current

    if (session) {
      const xrRig = xrRigRef.current

      if (!xrRig) {
        return
      }

      const desiredRigPosition = desiredPose.position.clone()
      desiredRigPosition.y = Math.max(desiredRigPosition.y - 1.55, 0.25)
      xrRig.position.lerp(desiredRigPosition, computeDampFactor(delta, 2.4))
      xrRig.lookAt(desiredPose.target)

      if (xrRig.position.distanceToSquared(desiredRigPosition) < 0.08) {
        isTransitioningRef.current = false
      }

      maybeBroadcastCameraMetrics({
        metrics: computeUniverseScaleMetrics(camera.position.length()),
        metricsCallbackRef,
        metricsSnapshotRef,
      })

      return
    }

    const controls = controlsRef.current

    if (!controls) {
      return
    }

    controls.minDistance = THREE.MathUtils.damp(
      controls.minDistance,
      desiredPose.minDistance,
      4.8,
      delta,
    )
    controls.maxDistance = THREE.MathUtils.damp(
      controls.maxDistance,
      Math.max(desiredPose.maxDistance, realisticSolarSceneSettings.galaxy.maxZoomDistance),
      4.8,
      delta,
    )

    if (isTransitioningRef.current) {
      const factor = computeDampFactor(delta, 3.8)
      camera.position.lerp(desiredPose.position, factor)
      controls.target.lerp(desiredPose.target, factor)

      if (isPoseSettled(camera.position, controls.target, desiredPose)) {
        isTransitioningRef.current = false
      }
    } else {
      if (view === 'focus' && selectedBody) {
        syncScaleAwareFocusTarget({
          camera,
          controls,
          delta,
          getBodyPosition,
          selectedBody,
          tempStore,
        })
      }

      if (hasMovementInput(keyStateRef.current)) {
        applyDesktopFlight({
          camera,
          controls,
          delta,
          desiredPose,
          getBodyPosition,
          keyState: keyStateRef.current,
          selectedBody,
          tempStore,
        })
      }

      syncGalaxyTarget({
        camera,
        controls,
        delta,
        tempStore,
      })
    }

    const metrics = computeUniverseScaleMetrics(camera.position.length())
    controls.zoomSpeed = THREE.MathUtils.lerp(
      0.82,
      1.18,
      metrics.deepSpaceBlend * 0.45 + metrics.galaxyBlend * 0.55,
    )
    controls.update()

    maybeBroadcastCameraMetrics({
      metrics,
      metricsCallbackRef,
      metricsSnapshotRef,
    })
  })

  return (
    <>
      <group ref={xrRigRef}>
        <XROrigin position={[0, 0, 0]} />
      </group>

      {!session && (
        <OrbitControls
          ref={controlsRef}
          dampingFactor={0.08}
          enableDamping
          enablePan={view === 'overview'}
          enableRotate={!isTopDownOverview}
          enableZoom
          makeDefault
          maxDistance={realisticSolarSceneSettings.galaxy.maxZoomDistance}
          maxPolarAngle={isTopDownOverview ? 0.06 : Math.PI / 1.96}
          minDistance={isTopDownOverview ? topOverviewPose.minDistance : overviewPose.minDistance}
          minPolarAngle={isTopDownOverview ? 0.01 : Math.PI / 10}
          onStart={() => {
            isTransitioningRef.current = false
          }}
          panSpeed={0.7}
          rotateSpeed={0.58}
          target={[overviewPose.target.x, overviewPose.target.y, overviewPose.target.z]}
          zoomSpeed={0.82}
        />
      )}
    </>
  )
}

function applyDesktopFlight({
  camera,
  controls,
  delta,
  desiredPose,
  getBodyPosition,
  keyState,
  selectedBody,
  tempStore,
}: {
  camera: THREE.Camera
  controls: OrbitControlsImpl
  delta: number
  desiredPose: CameraPose
  getBodyPosition: (bodyId: string) => THREE.Vector3 | null
  keyState: Record<string, boolean>
  selectedBody: SolarSystemBody | null
  tempStore: FlightTempStore
}) {
  const { correction, forward, movement, offsetFromBody, right, sunNormal, target, up } = tempStore

  forward.set(0, 0, -1).applyQuaternion(camera.quaternion)
  right.set(1, 0, 0).applyQuaternion(camera.quaternion)
  forward.y = 0
  right.y = 0

  if (forward.lengthSq() < 0.0001) {
    forward.set(0, 0, -1)
  }

  if (right.lengthSq() < 0.0001) {
    right.set(1, 0, 0)
  }

  forward.normalize()
  right.normalize()
  movement.set(0, 0, 0)

  if (keyState.KeyW) {
    movement.add(forward)
  }

  if (keyState.KeyS) {
    movement.sub(forward)
  }

  if (keyState.KeyD) {
    movement.add(right)
  }

  if (keyState.KeyA) {
    movement.sub(right)
  }

  if (keyState.Space) {
    movement.add(up)
  }

  if (keyState.KeyC) {
    movement.sub(up)
  }

  if (movement.lengthSq() < 0.0001) {
    return
  }

  movement.normalize()

  const speedMultiplier = keyState.ShiftLeft || keyState.ShiftRight ? 1.85 : 1
  const baseDistance = camera.position.distanceTo(controls.target)
  const speed = THREE.MathUtils.clamp(baseDistance * 0.46, 10, 82) * speedMultiplier

  movement.multiplyScalar(speed * delta)
  camera.position.add(movement)
  target.copy(controls.target).add(movement)

  if (selectedBody) {
    const focusPosition = getBodyPosition(selectedBody.id)

    if (focusPosition) {
      const minClearance = Math.max(selectedBody.radiusScale * 1.22, desiredPose.minDistance * 0.58, 2.1)
      const distanceToBody = camera.position.distanceTo(focusPosition)

      if (distanceToBody < minClearance) {
        offsetFromBody.copy(camera.position).sub(focusPosition)

        if (offsetFromBody.lengthSq() < 0.0001) {
          offsetFromBody.set(0, 0, 1)
        }

        offsetFromBody.setLength(minClearance)
        correction.copy(focusPosition).add(offsetFromBody).sub(camera.position)
        camera.position.add(correction)
        target.add(correction)
      }
    }
  } else {
    const minSunClearance = 24

    if (camera.position.lengthSq() < minSunClearance * minSunClearance) {
      sunNormal.copy(camera.position)

      if (sunNormal.lengthSq() < 0.0001) {
        sunNormal.set(0, 0, 1)
      }

      sunNormal.setLength(minSunClearance)
      correction.copy(sunNormal).sub(camera.position)
      camera.position.add(correction)
      target.add(correction)
    }
  }

  controls.target.copy(target)
}

function maybeBroadcastCameraMetrics({
  metrics,
  metricsCallbackRef,
  metricsSnapshotRef,
}: {
  metrics: UniverseScaleMetrics
  metricsCallbackRef: MutableRefObject<(metrics: UniverseScaleMetrics) => void>
  metricsSnapshotRef: MutableRefObject<{
    metrics: UniverseScaleMetrics
    timestamp: number
  } | null>
}) {
  const now = performance.now()
  const lastSnapshot = metricsSnapshotRef.current

  if (
    !lastSnapshot ||
    lastSnapshot.metrics.scaleMode !== metrics.scaleMode ||
    Math.abs(lastSnapshot.metrics.galaxyBlend - metrics.galaxyBlend) > 0.025 ||
    Math.abs(lastSnapshot.metrics.deepSpaceBlend - metrics.deepSpaceBlend) > 0.025 ||
    now - lastSnapshot.timestamp > 180
  ) {
    metricsSnapshotRef.current = {
      metrics,
      timestamp: now,
    }
    metricsCallbackRef.current(metrics)
  }
}

function clonePose(pose: CameraPose): CameraPose {
  return {
    maxDistance: pose.maxDistance,
    minDistance: pose.minDistance,
    position: pose.position.clone(),
    target: pose.target.clone(),
  }
}

function hasMovementInput(keyState: Record<string, boolean>) {
  return (
    Boolean(keyState.KeyW) ||
    Boolean(keyState.KeyA) ||
    Boolean(keyState.KeyS) ||
    Boolean(keyState.KeyD) ||
    Boolean(keyState.Space) ||
    Boolean(keyState.KeyC)
  )
}

function isMoonBody(body: SolarSystemBody): body is SolarSystemMoonBody {
  return body.kind === 'moon'
}

function isTextInput(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  )
}

function smoothstepRange(value: number, start: number, end: number) {
  if (end <= start) {
    return value >= end ? 1 : 0
  }

  return THREE.MathUtils.smootherstep(value, start, end)
}

function syncGalaxyTarget({
  camera,
  controls,
  delta,
  tempStore,
}: {
  camera: THREE.Camera
  controls: OrbitControlsImpl
  delta: number
  tempStore: FlightTempStore
}) {
  const { desiredTarget, targetShift } = tempStore
  const distanceFromOrigin = camera.position.length()
  const galaxyBlend = smoothstepRange(
    distanceFromOrigin,
    realisticSolarSceneSettings.galaxy.revealStart,
    realisticSolarSceneSettings.galaxy.fullViewEnd,
  )

  if (galaxyBlend < 0.0001) {
    return
  }

  desiredTarget.copy(ORIGIN).lerp(GALAXY_CENTER, galaxyBlend * 0.72)
  targetShift.copy(desiredTarget).sub(controls.target)

  if (targetShift.lengthSq() < 0.000001) {
    return
  }

  targetShift.multiplyScalar(computeDampFactor(delta, 1.1 + galaxyBlend * 0.7))
  controls.target.add(targetShift)
  camera.position.add(targetShift)
}

function syncScaleAwareFocusTarget({
  camera,
  controls,
  delta,
  getBodyPosition,
  selectedBody,
  tempStore,
}: {
  camera: THREE.Camera
  controls: OrbitControlsImpl
  delta: number
  getBodyPosition: (bodyId: string) => THREE.Vector3 | null
  selectedBody: SolarSystemBody
  tempStore: FlightTempStore
}) {
  const { desiredTarget, parentTarget, targetShift } = tempStore
  const bodyPosition = getBodyPosition(selectedBody.id)

  if (!bodyPosition) {
    return
  }

  const orbitDistance = camera.position.distanceTo(controls.target)

  desiredTarget.copy(bodyPosition)

  if (isMoonBody(selectedBody)) {
    const planetPosition = getBodyPosition(selectedBody.parentPlanetId)

    if (planetPosition) {
      parentTarget.copy(planetPosition)

      const moonToPlanetBlend = smoothstepRange(
        orbitDistance,
        Math.max(selectedBody.focusDistance * 2.4, 7),
        Math.max(selectedBody.focusDistance * 5.2, selectedBody.orbitRadius * 5.5, 24),
      )

      desiredTarget.lerp(parentTarget, moonToPlanetBlend)
    }
  }

  const systemBlend = smoothstepRange(
    orbitDistance,
    Math.max(
      selectedBody.focusDistance * 5.8,
      isMoonBody(selectedBody) ? 26 : selectedBody.orbitRadius * 0.58,
      42,
    ),
    Math.max(
      selectedBody.focusDistance * 9.4,
      isMoonBody(selectedBody) ? 118 : selectedBody.orbitRadius * 1.18,
      140,
    ),
  )

  desiredTarget.lerp(ORIGIN, systemBlend)
  targetShift.copy(desiredTarget).sub(controls.target)

  if (targetShift.lengthSq() < 0.000001) {
    return
  }

  targetShift.multiplyScalar(computeDampFactor(delta, 2.8))
  controls.target.add(targetShift)
  camera.position.add(targetShift)
}
