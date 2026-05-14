import * as THREE from 'three'
import { realisticSolarSceneSettings } from '../realisticSolarSystemConfig'

export type UniverseScaleMode = 'planet-view' | 'solar-system' | 'deep-space' | 'milky-way'

export interface UniverseScaleMetrics {
  deepSpaceBlend: number
  distanceFromOrigin: number
  fullGalaxyBlend: number
  galaxyBlend: number
  scaleMode: UniverseScaleMode
  solarSystemBlend: number
}

export const ORIGIN = new THREE.Vector3(0, 0, 0)
export const GALAXY_CENTER = new THREE.Vector3(...realisticSolarSceneSettings.galaxy.center)

export function computeUniverseScaleMetrics(distanceFromOrigin: number): UniverseScaleMetrics {
  const deepSpaceBlend = smoothRange(
    distanceFromOrigin,
    realisticSolarSceneSettings.overviewPose.maxDistance * 0.58,
    realisticSolarSceneSettings.galaxy.revealStart,
  )
  const galaxyBlend = smoothRange(
    distanceFromOrigin,
    realisticSolarSceneSettings.galaxy.revealStart,
    realisticSolarSceneSettings.galaxy.revealEnd,
  )
  const fullGalaxyBlend = smoothRange(
    distanceFromOrigin,
    realisticSolarSceneSettings.galaxy.fullViewStart,
    realisticSolarSceneSettings.galaxy.fullViewEnd,
  )

  return {
    deepSpaceBlend,
    distanceFromOrigin,
    fullGalaxyBlend,
    galaxyBlend,
    scaleMode: getUniverseScaleMode(distanceFromOrigin),
    solarSystemBlend: 1 - deepSpaceBlend,
  }
}

export function getUniverseScaleLabel(mode: UniverseScaleMode) {
  switch (mode) {
    case 'planet-view':
      return "Sayyora ko'rinishi"
    case 'deep-space':
      return 'Koinot'
    case 'milky-way':
      return "Somon yo'li"
    case 'solar-system':
    default:
      return 'Quyosh tizimi'
  }
}

export function getUniverseScaleMode(distanceFromOrigin: number): UniverseScaleMode {
  if (distanceFromOrigin < 140) {
    return 'planet-view'
  }

  if (distanceFromOrigin < realisticSolarSceneSettings.galaxy.revealStart * 0.92) {
    return 'solar-system'
  }

  if (distanceFromOrigin < realisticSolarSceneSettings.galaxy.revealEnd * 0.88) {
    return 'deep-space'
  }

  return 'milky-way'
}

export function smoothRange(value: number, start: number, end: number) {
  if (end <= start) {
    return value >= end ? 1 : 0
  }

  return THREE.MathUtils.smootherstep(value, start, end)
}
