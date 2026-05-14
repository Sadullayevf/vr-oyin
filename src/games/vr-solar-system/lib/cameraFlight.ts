import * as THREE from 'three'
import { realisticSolarSceneSettings } from '../realisticSolarSystemConfig'

export interface CameraPose {
  position: THREE.Vector3
  target: THREE.Vector3
  minDistance: number
  maxDistance: number
}

const OVERVIEW_POSITION = new THREE.Vector3(...realisticSolarSceneSettings.overviewPose.position)
const OVERVIEW_TOP_POSITION = new THREE.Vector3(...realisticSolarSceneSettings.topOverviewPose.position)
const OVERVIEW_TARGET = new THREE.Vector3(...realisticSolarSceneSettings.overviewPose.target)

export function createOverviewPose(): CameraPose {
  return {
    maxDistance: realisticSolarSceneSettings.overviewPose.maxDistance,
    minDistance: realisticSolarSceneSettings.overviewPose.minDistance,
    position: OVERVIEW_POSITION.clone(),
    target: OVERVIEW_TARGET.clone(),
  }
}

export function createTopOverviewPose(): CameraPose {
  return {
    maxDistance: realisticSolarSceneSettings.topOverviewPose.maxDistance,
    minDistance: realisticSolarSceneSettings.topOverviewPose.minDistance,
    position: OVERVIEW_TOP_POSITION.clone(),
    target: OVERVIEW_TARGET.clone(),
  }
}

export function createPlanetPose(
  planetPosition: THREE.Vector3,
  focusDistance: number,
  orbitRadius: number,
  bodyRadius: number,
): CameraPose {
  const radialDirection = planetPosition.clone().normalize()

  if (radialDirection.lengthSq() < 0.001) {
    radialDirection.set(0.24, 0.18, 1).normalize()
  }

  const sideDirection = new THREE.Vector3(-radialDirection.z, 0, radialDirection.x)
    .normalize()
    .multiplyScalar(focusDistance * 0.28)

  const lift = new THREE.Vector3(0, focusDistance * 0.26, 0)
  const offset = radialDirection
    .clone()
    .multiplyScalar(focusDistance * 0.92)
    .add(sideDirection)
    .add(lift)

  const minDistance = Math.max(bodyRadius * 1.42, focusDistance * 0.52, 2.4)
  const maxDistance = Math.max(
    focusDistance * 3.2,
    Math.min(orbitRadius * 0.82, focusDistance * 4.5),
  )

  return {
    maxDistance,
    minDistance,
    position: planetPosition.clone().add(offset),
    target: planetPosition.clone(),
  }
}

export function computeDampFactor(delta: number, smoothing = 3.4) {
  return 1 - Math.exp(-smoothing * delta)
}

export function isPoseSettled(
  currentPosition: THREE.Vector3,
  currentTarget: THREE.Vector3,
  desiredPose: CameraPose,
) {
  return (
    currentPosition.distanceToSquared(desiredPose.position) < 0.02 &&
    currentTarget.distanceToSquared(desiredPose.target) < 0.02
  )
}
