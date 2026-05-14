import { useMemo, useState } from 'react'
import {
  primarySolarSystemPlanets,
  solarSystemPlanets,
  type PlanetFamily,
  type PlanetMoonConfig,
  type SolarSystemPlanet,
} from '../../../data/solarSystemPlanets'
import {
  readSolarProgress,
  writeSolarProgress,
  type SolarProgress,
} from '../lib/solarProgress'
import { getRealisticPlanetSceneConfig } from '../realisticSolarSystemConfig'

export type SolarSystemView = 'overview' | 'focus'
export type SolarOverviewPerspective = 'angled' | 'top'

export type SolarSystemPlanetBody = SolarSystemPlanet & {
  kind: 'planet'
  typeLabelUz: string
}

export interface SolarSystemMoonBody {
  id: string
  kind: 'moon'
  nameUz: string
  shortDescriptionUz: string
  factsUz: string[]
  focusDistance: number
  orbitRadius: number
  radiusScale: number
  relationUz: string
  uiBadge?: string
  parentPlanetId: string
  parentPlanetNameUz: string
  typeLabelUz: string
}

export type SolarSystemBody = SolarSystemPlanetBody | SolarSystemMoonBody

interface UseSolarSystemStateResult {
  areOrbitLinesVisible: boolean
  cameraResetVersion: number
  goToNextPlanet: () => void
  goToPreviousPlanet: () => void
  isSunBoosted: boolean
  overviewPerspective: SolarOverviewPerspective
  planets: SolarSystemPlanetBody[]
  progress: SolarProgress
  returnToSystem: () => void
  selectBody: (bodyId: string) => void
  selectMoon: (moonId: string) => void
  selectPlanet: (planetId: string) => void
  selectedBody: SolarSystemBody | null
  selectedBodyId: string | null
  selectedMoonId: string | null
  selectedPlanetId: string | null
  setOverviewPerspective: (perspective: SolarOverviewPerspective) => void
  toggleOrbitLines: () => void
  toggleSunBoost: () => void
  view: SolarSystemView
  visitedPrimaryCount: number
}

export function useSolarSystemState(): UseSolarSystemStateResult {
  const [progress, setProgress] = useState<SolarProgress>(() => readSolarProgress())
  const [areOrbitLinesVisible, setAreOrbitLinesVisible] = useState(false)
  const [cameraResetVersion, setCameraResetVersion] = useState(0)
  const [isSunBoosted, setIsSunBoosted] = useState(false)
  const [overviewPerspective, setOverviewPerspective] = useState<SolarOverviewPerspective>('angled')
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null)
  const [view, setView] = useState<SolarSystemView>('overview')

  const planets = useMemo<SolarSystemPlanetBody[]>(
    () =>
      solarSystemPlanets.map((planet) => {
        const runtimeConfig = getRealisticPlanetSceneConfig(planet.id)
        const runtimeRing = runtimeConfig.ring
        const baseRing = planet.ring

        return {
          ...planet,
          focusDistance: runtimeConfig.focusDistance,
          hasRings: Boolean(runtimeRing ?? baseRing),
          kind: 'planet',
          moons: runtimeConfig.moons ?? planet.moons,
          orbitRadius: runtimeConfig.orbitRadius,
          orbitSpeed: runtimeConfig.orbitSpeed,
          radiusScale: runtimeConfig.radiusScale,
          ring:
            runtimeRing || baseRing
              ? {
                  color: baseRing?.color ?? planet.visual.accentColor,
                  innerRadius: runtimeRing?.innerRadius ?? baseRing?.innerRadius ?? 0,
                  opacity: runtimeRing?.opacity ?? baseRing?.opacity ?? 0.88,
                  outerRadius: runtimeRing?.outerRadius ?? baseRing?.outerRadius ?? 0,
                }
              : undefined,
          rotationSpeed: runtimeConfig.rotationSpeed,
          typeLabelUz: planetTypeLabel(planet.type),
        }
      }),
    [],
  )

  const moonBodies = useMemo<SolarSystemMoonBody[]>(
    () =>
      planets.flatMap((planet) =>
        (planet.moons ?? []).map((moon) => createMoonBody(planet, moon)),
      ),
    [planets],
  )

  const selectedBody = useMemo<SolarSystemBody | null>(
    () =>
      planets.find((planet) => planet.id === selectedBodyId) ??
      moonBodies.find((moon) => moon.id === selectedBodyId) ??
      null,
    [moonBodies, planets, selectedBodyId],
  )

  const selectedPlanetId = useMemo(
    () =>
      selectedBody
        ? selectedBody.kind === 'moon'
          ? selectedBody.parentPlanetId
          : selectedBody.id
        : null,
    [selectedBody],
  )

  const selectedMoonId = useMemo(
    () => (selectedBody?.kind === 'moon' ? selectedBody.id : null),
    [selectedBody],
  )

  const visitedPrimaryCount = useMemo(
    () =>
      progress.visitedPlanetIds.filter((planetId) =>
        primarySolarSystemPlanets.some((planet) => planet.id === planetId),
      ).length,
    [progress.visitedPlanetIds],
  )

  const persistSelection = (planetId: string) => {
    setProgress((current) => {
      const nextVisitedPlanetIds = current.visitedPlanetIds.includes(planetId)
        ? current.visitedPlanetIds
        : [...current.visitedPlanetIds, planetId]

      const nextProgress = {
        lastVisitedPlanetId: planetId,
        visitedPlanetIds: nextVisitedPlanetIds,
      }

      writeSolarProgress(nextProgress)
      return nextProgress
    })
  }

  const selectBody = (bodyId: string) => {
    const planet = planets.find((item) => item.id === bodyId)

    if (planet) {
      setSelectedBodyId(planet.id)
      setView('focus')
      persistSelection(planet.id)
      return
    }

    const moon = moonBodies.find((item) => item.id === bodyId)

    if (!moon) {
      return
    }

    setSelectedBodyId(moon.id)
    setView('focus')
    persistSelection(moon.parentPlanetId)
  }

  const selectPlanet = (planetId: string) => selectBody(planetId)
  const selectMoon = (moonId: string) => selectBody(moonId)

  const returnToSystem = () => {
    setView('overview')
    setSelectedBodyId(null)
    setCameraResetVersion((current) => current + 1)
  }

  const moveSelection = (direction: 'next' | 'previous') => {
    const currentIndex = planets.findIndex((planet) => planet.id === selectedPlanetId)
    const baseIndex = currentIndex >= 0 ? currentIndex : 0
    const nextIndex =
      direction === 'next'
        ? (baseIndex + 1) % planets.length
        : (baseIndex - 1 + planets.length) % planets.length

    selectPlanet(planets[nextIndex].id)
  }

  return {
    areOrbitLinesVisible,
    cameraResetVersion,
    goToNextPlanet: () => moveSelection('next'),
    goToPreviousPlanet: () => moveSelection('previous'),
    isSunBoosted,
    overviewPerspective,
    planets,
    progress,
    returnToSystem,
    selectBody,
    selectMoon,
    selectPlanet,
    selectedBody,
    selectedBodyId,
    selectedMoonId,
    selectedPlanetId,
    setOverviewPerspective,
    toggleOrbitLines: () => setAreOrbitLinesVisible((current) => !current),
    toggleSunBoost: () => setIsSunBoosted((current) => !current),
    view,
    visitedPrimaryCount,
  }
}

function createMoonBody(
  parentPlanet: SolarSystemPlanetBody,
  moon: PlanetMoonConfig,
): SolarSystemMoonBody {
  return {
    factsUz: moon.factsUz,
    focusDistance: moon.focusDistance,
    id: moon.id,
    kind: 'moon',
    nameUz: moon.nameUz,
    orbitRadius: moon.orbitRadius,
    parentPlanetId: parentPlanet.id,
    parentPlanetNameUz: parentPlanet.nameUz,
    radiusScale: moon.size,
    relationUz: moon.relationUz,
    shortDescriptionUz: moon.shortDescriptionUz,
    typeLabelUz: "Tabiiy yo'ldosh",
    uiBadge: moon.uiBadge,
  }
}

function planetTypeLabel(type: PlanetFamily) {
  switch (type) {
    case 'gas-giant':
      return 'Gaz giganti'
    case 'ice-giant':
      return 'Muz giganti'
    case 'dwarf-planet':
      return 'Mitti sayyora'
    case 'rocky':
    default:
      return 'Toshli sayyora'
  }
}
