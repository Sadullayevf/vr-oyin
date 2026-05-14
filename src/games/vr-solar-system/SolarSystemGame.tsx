import { createXRStore } from '@react-three/xr'
import { useEffect, useState } from 'react'
import { XRModeButtons } from '../../components/shared/XRModeButtons'
import type { GameCoverProps, GameRuntimeProps } from '../../data/games'
import { detectXRSupport, getInitialXRSupport } from '../../lib/xrSupport'
import { useSolarSystemState } from './hooks/useSolarSystemState'
import {
  computeUniverseScaleMetrics,
  type UniverseScaleMetrics,
} from './lib/universeScale'
import { realisticSolarSceneSettings } from './realisticSolarSystemConfig'
import { SolarSystemScene } from './SolarSystemScene'
import { SolarSystemUI } from './SolarSystemUI'
import styles from './SolarSystemGame.module.css'

export function SolarSystemGame(_: GameRuntimeProps) {
  const solarSystem = useSolarSystemState()
  const [isMenuOpen, setIsMenuOpen] = useState(true)
  const [cameraMetrics, setCameraMetrics] = useState<UniverseScaleMetrics>(() =>
    computeUniverseScaleMetrics(Math.hypot(...realisticSolarSceneSettings.overviewPose.position)),
  )
  const [xrStore] = useState(() => createXRStore())
  const [xrSupport, setXrSupport] = useState(() => getInitialXRSupport())
  const [xrError, setXrError] = useState<string | null>(null)
  const [isInXRSession, setIsInXRSession] = useState(false)

  useEffect(() => {
    let isMounted = true

    void detectXRSupport().then((nextSupport) => {
      if (isMounted) {
        setXrSupport(nextSupport)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (isInXRSession) {
      setXrError(null)
    }
  }, [isInXRSession])

  return (
    <div className={styles.shell}>
      <div className={[styles.menuStack, !isMenuOpen ? styles.collapsed : ''].filter(Boolean).join(' ')}>
        {isMenuOpen && (
          <XRModeButtons onError={setXrError} showAR={false} store={xrStore} support={xrSupport} />
        )}

        <button
          aria-pressed={isMenuOpen}
          className={styles.menuButton}
          onClick={() => setIsMenuOpen((current) => !current)}
          type="button"
        >
          {isMenuOpen ? 'Menyuni yashirish' : "Menyuni ko'rsatish"}
        </button>
      </div>

      {isMenuOpen && (
        <SolarSystemUI
          areOrbitLinesVisible={solarSystem.areOrbitLinesVisible}
          cameraMetrics={cameraMetrics}
          isInXRSession={isInXRSession}
          isSunBoosted={solarSystem.isSunBoosted}
          onNextPlanet={solarSystem.goToNextPlanet}
          onPreviousPlanet={solarSystem.goToPreviousPlanet}
          onReturnToSystem={solarSystem.returnToSystem}
          onSelectBody={solarSystem.selectBody}
          onSelectPlanet={solarSystem.selectPlanet}
          onSetOverviewPerspective={solarSystem.setOverviewPerspective}
          onToggleOrbitLines={solarSystem.toggleOrbitLines}
          overviewPerspective={solarSystem.overviewPerspective}
          planets={solarSystem.planets}
          progress={solarSystem.progress}
          selectedBody={solarSystem.selectedBody}
          support={xrSupport}
          view={solarSystem.view}
          visitedPrimaryCount={solarSystem.visitedPrimaryCount}
          xrError={xrError}
        />
      )}

      <SolarSystemScene
        areOrbitLinesVisible={solarSystem.areOrbitLinesVisible}
        cameraResetVersion={solarSystem.cameraResetVersion}
        isSunBoosted={solarSystem.isSunBoosted}
        onCameraMetricsChange={setCameraMetrics}
        onSelectBody={solarSystem.selectBody}
        onSessionStateChange={setIsInXRSession}
        onToggleSunBoost={solarSystem.toggleSunBoost}
        overviewPerspective={solarSystem.overviewPerspective}
        planets={solarSystem.planets}
        selectedBody={solarSystem.selectedBody}
        selectedBodyId={solarSystem.selectedBodyId}
        selectedMoonId={solarSystem.selectedMoonId}
        selectedPlanetId={solarSystem.selectedPlanetId}
        store={xrStore}
        view={solarSystem.view}
      />
    </div>
  )
}

export function SolarSystemCover({ highlighted = false }: GameCoverProps) {
  return (
    <div
      className={['cover', styles.coverSolarSystem, highlighted ? 'cover-highlighted' : '']
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.coverSolarSun} />
      <div className={[styles.coverSolarOrbit, styles.coverSolarOrbitA].join(' ')} />
      <div className={[styles.coverSolarOrbit, styles.coverSolarOrbitB].join(' ')} />
      <div className={[styles.coverSolarOrbit, styles.coverSolarOrbitC].join(' ')} />
      <div className={[styles.coverSolarPlanet, styles.coverSolarEarth].join(' ')} />
      <div className={[styles.coverSolarPlanet, styles.coverSolarJupiter].join(' ')} />
      <div className={[styles.coverSolarPlanet, styles.coverSolarSaturn].join(' ')}>
        <span />
      </div>
      <div className={[styles.coverSolarPlanet, styles.coverSolarNeptune].join(' ')} />
    </div>
  )
}
