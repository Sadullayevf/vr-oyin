import { UnsupportedXRNotice } from '../../components/shared/UnsupportedXRNotice'
import { primarySolarSystemPlanets } from '../../data/solarSystemPlanets'
import type { XRSupportState } from '../../lib/xrSupport'
import type {
  SolarOverviewPerspective,
  SolarSystemBody,
  SolarSystemPlanetBody,
  SolarSystemView,
} from './hooks/useSolarSystemState'
import {
  getUniverseScaleLabel,
  type UniverseScaleMetrics,
} from './lib/universeScale'
import type { SolarProgress } from './lib/solarProgress'
import { PlanetInfoPanel } from './PlanetInfoPanel'
import styles from './SolarSystemUI.module.css'

interface SolarSystemUIProps {
  areOrbitLinesVisible: boolean
  cameraMetrics: UniverseScaleMetrics
  isInXRSession: boolean
  isSunBoosted: boolean
  overviewPerspective: SolarOverviewPerspective
  planets: SolarSystemPlanetBody[]
  progress: SolarProgress
  selectedBody: SolarSystemBody | null
  support: XRSupportState
  view: SolarSystemView
  visitedPrimaryCount: number
  xrError: string | null
  onNextPlanet: () => void
  onPreviousPlanet: () => void
  onReturnToSystem: () => void
  onSelectBody: (bodyId: string) => void
  onSelectPlanet: (planetId: string) => void
  onSetOverviewPerspective: (perspective: SolarOverviewPerspective) => void
  onToggleOrbitLines: () => void
}

export function SolarSystemUI({
  areOrbitLinesVisible,
  cameraMetrics,
  isInXRSession,
  isSunBoosted,
  overviewPerspective,
  planets,
  progress,
  selectedBody,
  support,
  view,
  visitedPrimaryCount,
  xrError,
  onNextPlanet,
  onPreviousPlanet,
  onReturnToSystem,
  onSelectBody,
  onSelectPlanet,
  onSetOverviewPerspective,
  onToggleOrbitLines,
}: SolarSystemUIProps) {
  const lastVisitedPlanet = planets.find((planet) => planet.id === progress.lastVisitedPlanetId) ?? null
  const isFocusView = view === 'focus' && Boolean(selectedBody)
  const isOverviewView = view === 'overview'
  const isTopOverview = isOverviewView && overviewPerspective === 'top'
  const scaleLabel = getUniverseScaleLabel(cameraMetrics.scaleMode)
  const statusLabel = isFocusView
    ? selectedBody?.kind === 'moon'
      ? 'Oy fokusi'
      : 'Sayyora fokusi'
    : 'Quyosh tizimi'
  const scaleHelperText =
    cameraMetrics.scaleMode === 'milky-way'
      ? "Somon yo'li to'liq ochildi. G'ildirakni yuqoriga aylantirib Quyosh tizimiga silliq qayting yoki 'Tizimga qaytish' tugmasini bosing."
      : cameraMetrics.scaleMode === 'deep-space'
        ? "Chuqur koinot o'tishi faol. Quyosh tizimi asta-sekin kichraymoqda va galaktika qatlamlari tabiiy ravishda paydo bo'lmoqda."
        : cameraMetrics.scaleMode === 'planet-view'
          ? "Yaqin fokus faol. Sayyora yoki Oy detallarini yaqin ko'rish uchun orbit kameradan foydalaning."
          : "Quyosh tizimi masshtabi faol. G'ildirakni pastga aylantirib tizimdan uzoqlashing va Somon yo'liga chiqishni boshlang."
  const helperText = isFocusView
    ? selectedBody?.kind === 'moon'
      ? "Oy fokusda. G'ildirak bilan yaqinlashing, WASD bilan Yer atrofida uching va Oy yuzasini turli burchaklardan kuzating."
      : `${selectedBody?.nameUz ?? 'Sayyora'} fokusda. Kamera silliq yetib keldi, endi g'ildirak bilan zoom qiling va WASD bilan erkin harakatlaning.`
    : "To'liq tizim ochiq. Sichqoncha bilan aylantiring, g'ildirak bilan yaqinlashing, WASD bilan uching, Shift bilan tezlashing va Quyoshni bosib sahnani yoriting."
  const navigationText = isTopOverview
    ? "Tepadan ko'rinish faol. Orbit yo'llari, ichki sayyoralar va Yer-Oy tizimini yuqoridan kuzating."
    : cameraMetrics.scaleMode === 'milky-way'
      ? "Somon yo'li ko'rinishi faol. Quyosh tizimi endi kichik marker sifatida ko'rinadi, ammo barcha eski interaktiv imkoniyatlar saqlanib qoladi."
      : cameraMetrics.scaleMode === 'deep-space'
        ? "Masshtab endi Quyosh tizimidan tashqariga chiqdi. Scroll davom ettirilsa, galaktika silliq ravishda dominant ko'rinishga o'tadi."
        : "Zoom endi Quyosh tizimidan Somon yo'ligacha uzluksiz ishlaydi. Sayyoralarni tanlang, orbitlarni boshqaring va tizim bo'ylab erkin harakatlaning."

  return (
    <div className={styles.overlay} data-view={view}>
      <div
        className={[styles.stats, isFocusView || isOverviewView ? styles.statsCompact : '']
          .filter(Boolean)
          .join(' ')}
      >
        <div className="museum-stat-card">
          <span>Ko'rinish</span>
          <strong>{isInXRSession ? 'VR rejimi' : 'Kompyuter rejimi'}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Holat</span>
          <strong>{statusLabel}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Masshtab</span>
          <strong>{scaleLabel}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Rakurs</span>
          <strong>{isTopOverview ? "Tepadan ko'rish" : "Qiya ko'rinish"}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Ko'rilgan sayyoralar</span>
          <strong>
            {visitedPrimaryCount}/{primarySolarSystemPlanets.length}
          </strong>
        </div>
        <div className="museum-stat-card">
          <span>Tanlangan obyekt</span>
          <strong>{selectedBody?.nameUz ?? 'Tizim'}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Quyosh</span>
          <strong>{isSunBoosted ? 'Kuchaygan' : 'Oddiy'}</strong>
        </div>
        <div className="museum-stat-card">
          <span>So'nggi kuzatilgan</span>
          <strong>{lastVisitedPlanet?.nameUz ?? "Hali tanlanmagan"}</strong>
        </div>
      </div>

      <div className={styles.panelStack}>
        <section className={styles.mainPanel}>
          <p className="eyebrow">Koinot bo'ylab sayohat</p>
          <div className={styles.headerRow}>
            <h1>{isFocusView && selectedBody ? selectedBody.nameUz : 'Koinot sayohati: Quyosh tizimi'}</h1>
            <span className={styles.scalePill}>{scaleLabel}</span>
          </div>

          {isOverviewView && (
            <p className="museum-panel-text">{navigationText}</p>
          )}

          <p className={styles.helper}>{helperText}</p>
          <p className={styles.scaleNote}>{scaleHelperText}</p>

          {support.checked && !support.isVRSupported && (
            <UnsupportedXRNotice message={support.message} />
          )}

          <UnsupportedXRNotice message={xrError} />

          <div className={styles.actionRow}>
            {isFocusView && selectedBody ? (
              <>
                <button className="game-action-button secondary" onClick={onPreviousPlanet} type="button">
                  Oldingi sayyora
                </button>
                {selectedBody.kind === 'moon' && (
                  <button
                    className="game-action-button secondary"
                    onClick={() => onSelectPlanet(selectedBody.parentPlanetId)}
                    type="button"
                  >
                    Yerni ko'rish
                  </button>
                )}
                <button className="game-action-button" onClick={onReturnToSystem} type="button">
                  Tizimga qaytish
                </button>
                <button className="game-action-button secondary" onClick={onNextPlanet} type="button">
                  Keyingi sayyora
                </button>
                <button className="game-action-button secondary" onClick={onToggleOrbitLines} type="button">
                  {areOrbitLinesVisible ? "Orbit chiziqlarini yashirish" : "Orbit chiziqlarini ko'rsatish"}
                </button>
              </>
            ) : (
              <>
                <button
                  className="game-action-button secondary"
                  onClick={() =>
                    onSetOverviewPerspective(overviewPerspective === 'top' ? 'angled' : 'top')
                  }
                  type="button"
                >
                  {overviewPerspective === 'top' ? "Qiya ko'rinish" : "Tepadan ko'rish"}
                </button>
                <button className="game-action-button secondary" onClick={onToggleOrbitLines} type="button">
                  {areOrbitLinesVisible ? "Orbit chiziqlarini yashirish" : "Orbit chiziqlarini ko'rsatish"}
                </button>
                {lastVisitedPlanet && (
                  <button
                    className="game-action-button"
                    onClick={() => onSelectPlanet(lastVisitedPlanet.id)}
                    type="button"
                  >
                    So'nggi sayyoraga qaytish
                  </button>
                )}
                {(cameraMetrics.scaleMode === 'deep-space' || cameraMetrics.scaleMode === 'milky-way') && (
                  <button className="game-action-button" onClick={onReturnToSystem} type="button">
                    Tizimga qaytish
                  </button>
                )}
                <button
                  className="game-action-button secondary"
                  onClick={() => onSelectPlanet('earth')}
                  type="button"
                >
                  Yerdan boshlash
                </button>
              </>
            )}
          </div>

          <div className={styles.callout}>
            <strong>Boshqaruvlar</strong>
            <p>
              Sichqoncha g'ildiragi zoom beradi, WASD erkin uchiradi, Shift tezlashtiradi,
              Space ko'taradi, C pastga tushiradi. Scroll pastga aylansa Quyosh tizimidan
              Somon yo'liga chiqasiz, yuqoriga aylansa yana tizimga qaytasiz. Quyoshni bossangiz
              yorug'lik kuchayadi va sahna yanada yorqin ko'rinadi.
            </p>
          </div>

          {isOverviewView && !isTopOverview && (
            <div className={styles.callout}>
              <strong>Asosiy tartib</strong>
              <p>Merkuriy, Venera, Yer, Oy, Mars, Yupiter, Saturn, Uran, Neptun va bonus obyekt sifatida Pluton.</p>
            </div>
          )}
        </section>

        <PlanetInfoPanel
          onClose={onReturnToSystem}
          onSelectBody={onSelectBody}
          onSelectPlanet={onSelectPlanet}
          planets={planets}
          progress={progress}
          selectedBody={selectedBody}
          view={view}
        />
      </div>
    </div>
  )
}
