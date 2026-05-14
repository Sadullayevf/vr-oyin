import type { MuseumArtifact, MuseumExhibit } from '../../data/museumExhibits'
import { UnsupportedXRNotice } from '../../components/shared/UnsupportedXRNotice'
import type { XRSupportState } from '../../lib/xrSupport'
import { QuizPanel } from './QuizPanel'
import type { MuseumPhase } from './hooks/useHistoryMuseumState'

interface HistoryMuseumUIProps {
  exhibits: MuseumExhibit[]
  phase: MuseumPhase
  score: number
  progressPercent: number
  activeExhibit: MuseumExhibit | null
  activeArtifact: MuseumArtifact | null
  completedExhibitIds: string[]
  isInXRSession: boolean
  support: XRSupportState
  xrError: string | null
  quizFeedback: {
    correct: boolean
    message: string
  } | null
  onStartExperience: () => void
  onSelectExhibit: (exhibitId: string) => void
  onStartQuiz: () => void
  onAnswerQuiz: (optionId: string) => void
  onReturnToLobby: () => void
  onRestartExhibit: () => void
  onRestartMuseum: () => void
}

export function HistoryMuseumUI({
  exhibits,
  phase,
  score,
  progressPercent,
  activeExhibit,
  activeArtifact,
  completedExhibitIds,
  isInXRSession,
  support,
  xrError,
  quizFeedback,
  onStartExperience,
  onSelectExhibit,
  onStartQuiz,
  onAnswerQuiz,
  onReturnToLobby,
  onRestartExhibit,
  onRestartMuseum,
}: HistoryMuseumUIProps) {
  const currentLabel = activeExhibit?.title ?? 'Muzey foyesi'

  return (
    <div className="museum-overlay">
      <div className="museum-stats">
        <div className="museum-stat-card">
          <span>Ball</span>
          <strong>{score}</strong>
        </div>
        <div className="museum-stat-card">
          <span>Jarayon</span>
          <strong>{progressPercent}%</strong>
        </div>
        <div className="museum-stat-card">
          <span>Bo'limlar</span>
          <strong>
            {completedExhibitIds.length}/{exhibits.length}
          </strong>
        </div>
        <div className="museum-stat-card">
          <span>Rejim</span>
          <strong>{isInXRSession ? 'VR rejimi' : 'Kompyuter rejimi'}</strong>
        </div>
      </div>

      <div className="museum-panel-stack">
        <section className="museum-main-panel">
          <p className="eyebrow">Ta'limiy XR tajribasi</p>
          <h1>Chronicles VR: Tarix Muzeyi</h1>
          <p className="museum-panel-text">
            Muzey foyesidan boshlab tarixiy eksponatlarni ko'ring, artefaktlarni tanlang va to'rtta
            bo'lim bo'ylab qisqa testlarni bajaring. Tajriba kompyuterda ham, VR qurilmada ham
            to'liq ishlaydi.
          </p>

          {!isInXRSession && (
            <p className="museum-helper">
              Kompyuter rejimi yoqilgan. Sichqoncha va kamera boshqaruvi bilan o'rganing, so'ng
              mos VR brauzerida VR rejimiga o'ting.
            </p>
          )}

          {support.checked && !support.isVRSupported && (
            <UnsupportedXRNotice message={support.message} />
          )}

          <UnsupportedXRNotice message={xrError} />

          {phase === 'idle' && (
            <div className="museum-callout">
              <strong>Sayohatni foyedan boshlang.</strong>
              <p>
                Muzey turini boshlab, bo'limlarni oching, artefaktlarni ko'zdan kechiring va har bir
                sivilizatsiya bo'yicha yakuniy yutuqlarni to'plang.
              </p>
              <button className="game-action-button" onClick={onStartExperience} type="button">
                Muzeyga kirish
              </button>
            </div>
          )}

          {phase !== 'idle' && (
            <>
              <div className="museum-current-exhibit">
                <span>Joriy bo'lim</span>
                <strong>{currentLabel}</strong>
              </div>

              <div className="museum-exhibit-list">
                {exhibits.map((exhibit) => {
                  const completed = completedExhibitIds.includes(exhibit.id)
                  const active = activeExhibit?.id === exhibit.id

                  return (
                    <button
                      className={`museum-exhibit-chip ${active ? 'active' : ''} ${completed ? 'completed' : ''}`}
                      key={exhibit.id}
                      onClick={() => onSelectExhibit(exhibit.id)}
                      type="button"
                    >
                      {exhibit.title}
                    </button>
                  )
                })}
              </div>

              {activeExhibit && (
                <div className="museum-exhibit-details">
                  <div className="museum-exhibit-header">
                    <div>
                      <h2>{activeExhibit.title}</h2>
                      <p>{activeExhibit.period}</p>
                    </div>
                    <span
                      className="museum-theme-dot"
                      style={{ backgroundColor: activeExhibit.accentColor }}
                    />
                  </div>

                  <p>{activeExhibit.shortDescription}</p>

                  <div className="museum-facts">
                    {activeExhibit.facts.map((fact) => (
                      <p key={fact}>{fact}</p>
                    ))}
                  </div>
                </div>
              )}

              {activeArtifact && (
                <div className="museum-artifact-card">
                  <span>{activeArtifact.label}</span>
                  <strong>{activeArtifact.name}</strong>
                  <p>{activeArtifact.summary}</p>
                  <p className="museum-artifact-detail">{activeArtifact.detail}</p>
                </div>
              )}

              {quizFeedback && (
                <div className={`museum-feedback ${quizFeedback.correct ? 'correct' : ''}`}>
                  {quizFeedback.message}
                </div>
              )}

              <div className="museum-actions">
                {activeExhibit && phase !== 'quiz' && (
                  <button className="game-action-button" onClick={onStartQuiz} type="button">
                    Testni boshlash
                  </button>
                )}

                {activeExhibit && (
                  <button className="game-action-button secondary" onClick={onRestartExhibit} type="button">
                    Bo'limni qayta boshlash
                  </button>
                )}

                <button className="game-action-button secondary" onClick={onReturnToLobby} type="button">
                  Foyega qaytish
                </button>

                <button className="game-action-button secondary" onClick={onRestartMuseum} type="button">
                  Muzeyni qayta boshlash
                </button>
              </div>
            </>
          )}
        </section>

        {phase === 'quiz' && activeExhibit && (
          <QuizPanel
            exhibitTitle={activeExhibit.title}
            onAnswer={onAnswerQuiz}
            question={activeExhibit.quiz}
          />
        )}

        {phase === 'completed' && (
          <section className="museum-summary-panel">
            <p className="eyebrow">Muzey yakunlandi</p>
            <h2>Bosh kurator nishoni olindi</h2>
            <p>
              Siz barcha bo'limlarni tugatdingiz va yakuniy muzey mukofotini ochdingiz. Temuriylar
              va Markaziy Osiyo galereyasi Samarqand, ilm-fan va saroy san'atini bir yakunda
              birlashtirdi.
            </p>
          </section>
        )}
      </div>
    </div>
  )
}
