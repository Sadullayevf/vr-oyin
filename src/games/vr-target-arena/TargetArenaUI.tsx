import { UnsupportedXRNotice } from '../../components/shared/UnsupportedXRNotice'
import type { XRSupportState } from '../../lib/xrSupport'
import type { ArenaGamePhase } from './useTargetArenaState'

interface TargetArenaUIProps {
  phase: ArenaGamePhase
  score: number
  remainingSeconds: number
  finalScore: number | null
  isInXRSession: boolean
  support: XRSupportState
  xrError: string | null
  onStart: () => void
  onRestart: () => void
}

export function TargetArenaUI({
  phase,
  score,
  remainingSeconds,
  finalScore,
  isInXRSession,
  support,
  xrError,
  onStart,
  onRestart,
}: TargetArenaUIProps) {
  const status = getStatusLabel(phase)
  const modeLabel = isInXRSession ? 'VR rejimi' : 'Kompyuter rejimi'

  return (
    <div className="arena-hud">
      <div className="arena-hud-row arena-hud-top">
        <div className="arena-stat-card">
          <span className="arena-stat-label">Ball</span>
          <strong className="arena-stat-value">{score}</strong>
        </div>

        <div className="arena-stat-card">
          <span className="arena-stat-label">Vaqt</span>
          <strong className="arena-stat-value">{remainingSeconds.toString().padStart(2, '0')}s</strong>
        </div>

        <div className="arena-stat-card">
          <span className="arena-stat-label">Holat</span>
          <strong className="arena-stat-value">{status}</strong>
        </div>

        <div className="arena-stat-card">
          <span className="arena-stat-label">Ko'rinish</span>
          <strong className="arena-stat-value">{modeLabel}</strong>
        </div>
      </div>

      <div className="arena-panel">
        <p className="eyebrow">Asl o'yin saqlandi</p>
        <h1 className="arena-title">VR Target Arena</h1>

        <p>
          60 soniya davomida suzuvchi nishonlarni uring. Kompyuter rejimida sichqoncha ishlaydi,
          VR rejimida esa kontrollyor nuri bilan shu nishonlar uriladi.
        </p>

        {!isInXRSession && (
          <p className="arena-hint">
            Kompyuter rejimi yoqilgan. Nishonlarni sichqoncha bilan bosing yoki mos VR brauzerida
            VR rejimiga kiring.
          </p>
        )}

        {support.checked && !support.isVRSupported && (
          <UnsupportedXRNotice message={support.message} />
        )}

        <UnsupportedXRNotice message={xrError} />

        {phase === 'gameOver' && (
          <div className="arena-final-score">
            <span>Yakuniy ball</span>
            <strong>{finalScore ?? score}</strong>
          </div>
        )}

        <div className="arena-actions">
          {phase === 'idle' && (
            <button className="game-action-button" onClick={onStart} type="button">
              Boshlash
            </button>
          )}

          {phase === 'playing' && (
            <button className="game-action-button secondary" disabled type="button">
              O'yin davom etmoqda
            </button>
          )}

          {phase === 'gameOver' && (
            <button className="game-action-button" onClick={onRestart} type="button">
              Qayta boshlash
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function getStatusLabel(phase: ArenaGamePhase) {
  switch (phase) {
    case 'idle':
      return 'Tayyor'
    case 'playing':
      return 'Nishonlar faol'
    case 'gameOver':
      return 'O\'yin tugadi'
    default:
      return 'Tayyor'
  }
}
