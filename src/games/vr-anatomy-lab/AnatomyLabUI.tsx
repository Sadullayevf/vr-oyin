import { UnsupportedXRNotice } from '../../components/shared/UnsupportedXRNotice'
import type { AnatomyOrgan } from '../../data/anatomyOrgans'
import type { XRSupportState } from '../../lib/xrSupport'
import type { AnatomyProgress } from './lib/anatomyProgress'
import { LayerSwitcher } from './LayerSwitcher'
import { OrganInfoPanel } from './OrganInfoPanel'
import { QuizMode } from './QuizMode'
import type { AnatomyLayer, AnatomyMode } from './hooks/useAnatomyState'

interface AnatomyLabUIProps {
  organs: AnatomyOrgan[]
  selectedOrgan: AnatomyOrgan | null
  mode: AnatomyMode
  layer: AnatomyLayer
  focusMode: boolean
  quizTarget: AnatomyOrgan | null
  quizScore: number
  quizStep: number
  quizTotal: number
  quizFeedback: string | null
  savedProgress: AnatomyProgress
  isInXRSession: boolean
  support: XRSupportState
  xrError: string | null
  onSetMode: (mode: AnatomyMode) => void
  onSetLayer: (layer: AnatomyLayer) => void
  onSelectOrgan: (organId: string) => void
  onToggleFocusMode: () => void
  onResetSelection: () => void
  onRestartQuiz: () => void
}

export function AnatomyLabUI({
  organs,
  selectedOrgan,
  mode,
  layer,
  focusMode,
  quizTarget,
  quizScore,
  quizStep,
  quizTotal,
  quizFeedback,
  savedProgress,
  isInXRSession,
  support,
  xrError,
  onSetMode,
  onSetLayer,
  onSelectOrgan,
  onToggleFocusMode,
  onResetSelection,
  onRestartQuiz,
}: AnatomyLabUIProps) {
  return (
    <div className="anatomy-overlay">
      <div className="anatomy-stats">
        <div className="museum-stat-card">
          <span>Rejim</span>
          <strong>{modeLabel(mode)}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Qatlam</span>
          <strong>{layerLabel(layer)}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Tanlangan organ</span>
          <strong>{selectedOrgan?.titleUz ?? 'Tanlanmagan'}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Ko'rinish</span>
          <strong>{isInXRSession ? 'VR rejimi' : 'Kompyuter rejimi'}</strong>
        </div>
      </div>

      <div className="anatomy-panel-stack">
        <section className="anatomy-main-panel">
          <p className="eyebrow">Tibbiy XR tajribasi</p>
          <h1>VR Anatomiya Laboratoriyasi</h1>
          <p className="museum-panel-text">
            Tana qatlamlarini almashtiring, organlarni alohida fokusda ko'ring va ularning
            vazifalarini o'zbek tilida o'rganing. Barcha asosiy organlar ravshan ko'rinishi uchun
            yoritish va shaffof tashqi qobiq ehtiyotkorlik bilan tanlangan.
          </p>

          {!isInXRSession && (
            <p className="museum-helper">
              Kompyuter rejimi faol. Sichqoncha bilan organlarni tanlang va kamerani aylantirib
              tekshiring. VR qurilmada yanada yaxshi ishlaydi.
            </p>
          )}

          {support.checked && !support.isVRSupported && (
            <UnsupportedXRNotice message={support.message} />
          )}

          <UnsupportedXRNotice message={xrError} />

          <div className="anatomy-mode-switcher">
            <button
              className={`anatomy-chip ${mode === 'explore' ? 'active' : ''}`}
              onClick={() => onSetMode('explore')}
              type="button"
            >
              Erkin o'rganish
            </button>
            <button
              className={`anatomy-chip ${mode === 'quiz' ? 'active' : ''}`}
              onClick={() => onSetMode('quiz')}
              type="button"
            >
              Test rejimi
            </button>
            <button
              className={`anatomy-chip ${mode === 'layers' ? 'active' : ''}`}
              onClick={() => onSetMode('layers')}
              type="button"
            >
              Qatlamlar rejimi
            </button>
          </div>

          <LayerSwitcher
            activeLayer={layer}
            hasSelectedOrgan={Boolean(selectedOrgan)}
            onSelectLayer={onSetLayer}
          />

          <div className="anatomy-action-row">
            <button
              className="game-action-button secondary"
              disabled={!selectedOrgan}
              onClick={onToggleFocusMode}
              type="button"
            >
              {focusMode ? 'Fokusni bekor qilish' : 'Fokus rejimi'}
            </button>

            <button className="game-action-button secondary" onClick={onResetSelection} type="button">
              To'liq ko'rinishga qaytish
            </button>
          </div>

          <div className="anatomy-callout">
            <strong>Laboratoriya tavsiyasi</strong>
            <p>
              Avval "Ichki organlar" qatlamida umumiy joylashuvni ko'ring, keyin kerakli organni
              tanlab "Faqat tanlangan organ" yoki fokus rejimiga o'ting.
            </p>
          </div>
        </section>

        <OrganInfoPanel
          discoveredOrganIds={savedProgress.discoveredOrgans}
          onSelectOrgan={onSelectOrgan}
          organs={organs}
          selectedOrgan={selectedOrgan}
        />

        {mode === 'quiz' && (
          <QuizMode
            bestScore={savedProgress.bestQuizScore}
            completedSessions={savedProgress.completedQuizSessions}
            feedback={quizFeedback}
            onRestartQuiz={onRestartQuiz}
            quizScore={quizScore}
            quizStep={quizStep}
            quizTarget={quizTarget}
            quizTotal={quizTotal}
          />
        )}
      </div>
    </div>
  )
}

function modeLabel(mode: AnatomyMode) {
  switch (mode) {
    case 'explore':
      return "Erkin o'rganish"
    case 'layers':
      return 'Qatlamlar'
    case 'quiz':
      return 'Test rejimi'
    default:
      return "Erkin o'rganish"
  }
}

function layerLabel(layer: AnatomyLayer) {
  switch (layer) {
    case 'external':
      return "Tashqi ko'rinish"
    case 'skeletal':
      return 'Skelet'
    case 'muscular':
      return 'Mushaklar'
    case 'organs':
      return 'Ichki organlar'
    case 'selected':
      return 'Faqat tanlangan'
    default:
      return 'Ichki organlar'
  }
}
