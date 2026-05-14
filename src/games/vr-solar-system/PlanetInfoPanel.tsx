import type {
  SolarSystemBody,
  SolarSystemPlanetBody,
  SolarSystemView,
} from './hooks/useSolarSystemState'
import type { SolarProgress } from './lib/solarProgress'
import styles from './PlanetInfoPanel.module.css'

interface PlanetInfoPanelProps {
  planets: SolarSystemPlanetBody[]
  progress: SolarProgress
  selectedBody: SolarSystemBody | null
  view: SolarSystemView
  onClose: () => void
  onSelectBody: (bodyId: string) => void
  onSelectPlanet: (planetId: string) => void
}

export function PlanetInfoPanel({
  planets,
  progress,
  selectedBody,
  view,
  onClose,
  onSelectBody,
  onSelectPlanet,
}: PlanetInfoPanelProps) {
  const visitedPlanets = new Set(progress.visitedPlanetIds)

  return (
    <section className={styles.sidePanel} data-view={view}>
      {selectedBody ? (
        <>
          <div className={styles.panelHeaderRow}>
            <div className={styles.panelHeaderCopy}>
              <p className="eyebrow">Ma'lumot</p>
              <h2>{selectedBody.nameUz}</h2>
            </div>
            <button className={styles.closeButton} onClick={onClose} type="button">
              Yopish
            </button>
          </div>

          <div className={styles.planetHeader}>
            <div>
              <p className={styles.sideText}>{selectedBody.shortDescriptionUz}</p>
            </div>
            {selectedBody.uiBadge && <span className={styles.badge}>{selectedBody.uiBadge}</span>}
          </div>

          <div className={styles.planetMeta}>
            {selectedBody.kind === 'planet' ? (
              <>
                <p>
                  <span>Quyoshdan tartibi</span>
                  <strong>{selectedBody.orderFromSun}-sayyora</strong>
                </p>
                <p>
                  <span>Turi</span>
                  <strong>{selectedBody.typeLabelUz}</strong>
                </p>
                <p>
                  <span>Fokus masofasi</span>
                  <strong>{selectedBody.focusDistance.toFixed(1)} birlik</strong>
                </p>
              </>
            ) : (
              <>
                <p>
                  <span>Nima</span>
                  <strong>{selectedBody.typeLabelUz}</strong>
                </p>
                <p>
                  <span>Bog'liqligi</span>
                  <strong>{selectedBody.parentPlanetNameUz}ning tabiiy yo'ldoshi</strong>
                </p>
                <p>
                  <span>Harakati</span>
                  <strong>{selectedBody.relationUz}</strong>
                </p>
                <p>
                  <span>Fokus masofasi</span>
                  <strong>{selectedBody.focusDistance.toFixed(1)} birlik</strong>
                </p>
              </>
            )}
          </div>

          <div className={styles.factList}>
            {selectedBody.factsUz.map((fact) => (
              <p key={fact}>{fact}</p>
            ))}
          </div>

          {selectedBody.kind === 'planet' && selectedBody.isBonusObject && (
            <div className={styles.callout}>
              <strong>Bonus obyekt</strong>
              <p>Pluton asosiy sakkiz sayyora qatoriga kirmaydi va alohida mitti sayyora sifatida ko'rsatilgan.</p>
            </div>
          )}

          {selectedBody.kind === 'moon' && (
            <div className={styles.callout}>
              <strong>Oy</strong>
              <p>Oy Yer bilan gravitatsion juftlik hosil qilib, tun manzarasi va okean to'lqinlariga ta'sir ko'rsatadi.</p>
            </div>
          )}

          <div className={styles.panelActions}>
            {selectedBody.kind === 'moon' && (
              <button
                className="game-action-button secondary"
                onClick={() => onSelectPlanet(selectedBody.parentPlanetId)}
                type="button"
              >
                Yerni ko'rish
              </button>
            )}
            <button className="game-action-button secondary" onClick={onClose} type="button">
              Tizimga qaytish
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="eyebrow">Ma'lumot</p>
          <h2>To'liq tizim ko'rinishi</h2>
          <p className={styles.sideText}>
            Quyosh markazda joylashgan. Sakkiz asosiy sayyora ilmiy tartibda berilgan, Oy esa Yer atrofida
            tanlanadigan tabiiy yo'ldosh sifatida qo'shilgan.
          </p>
          <div className={styles.factList}>
            <p>Sayyorani yoki Oyni tanlang va kamera silliq uchib borib, uni yaqin masofadan ko'rsatadi.</p>
            <p>Quyoshni bosish yorug'likni kuchaytiradi, g'ildirak zoom qiladi va WASD bilan erkin sayohat qilasiz.</p>
          </div>
        </>
      )}

      <div className={styles.chipList}>
        {planets.flatMap((planet) => {
          const isPlanetVisited = visitedPlanets.has(planet.id)
          const items = [
            <button
              className={[
                styles.chip,
                selectedBody?.id === planet.id ? styles.chipActive : '',
                isPlanetVisited ? styles.chipVisited : '',
                planet.isBonusObject ? styles.chipBonus : '',
              ]
                .filter(Boolean)
                .join(' ')}
              key={planet.id}
              onClick={() => onSelectBody(planet.id)}
              type="button"
            >
              {planet.orderFromSun}. {planet.nameUz}
            </button>,
          ]

          for (const moon of planet.moons ?? []) {
            items.push(
              <button
                className={[
                  styles.chip,
                  selectedBody?.id === moon.id ? styles.chipActive : '',
                  isPlanetVisited ? styles.chipVisited : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                key={moon.id}
                onClick={() => onSelectBody(moon.id)}
                type="button"
              >
                {moon.nameUz}
              </button>,
            )
          }

          return items
        })}
      </div>
    </section>
  )
}
