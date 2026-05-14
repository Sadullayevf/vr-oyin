import { createXRStore } from '@react-three/xr'
import { useEffect, useMemo, useState } from 'react'
import { XRModeButtons } from '../../components/shared/XRModeButtons'
import type { GameCoverProps, GameRuntimeProps } from '../../data/games'
import { detectXRSupport, getInitialXRSupport } from '../../lib/xrSupport'
import { HistoryMuseumScene } from './HistoryMuseumScene'
import { HistoryMuseumUI } from './HistoryMuseumUI'
import { useHistoryMuseumState } from './hooks/useHistoryMuseumState'

export function HistoryMuseumGame({ onReportScore }: GameRuntimeProps) {
  const museum = useHistoryMuseumState()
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

  useEffect(() => {
    if (museum.score > 0) {
      onReportScore?.(museum.score)
    }
  }, [museum.score, onReportScore])

  const activeArtifact = useMemo(
    () =>
      museum.activeExhibit?.artifacts.find((artifact) => artifact.id === museum.activeArtifactId) ?? null,
    [museum.activeArtifactId, museum.activeExhibit],
  )

  return (
    <div className="museum-shell">
      <XRModeButtons onError={setXrError} store={xrStore} support={xrSupport} />

      <HistoryMuseumUI
        activeArtifact={activeArtifact}
        activeExhibit={museum.activeExhibit}
        completedExhibitIds={museum.completedExhibitIds}
        exhibits={museum.exhibits}
        isInXRSession={isInXRSession}
        onAnswerQuiz={museum.answerQuiz}
        onRestartExhibit={museum.restartExhibit}
        onRestartMuseum={museum.restartMuseum}
        onReturnToLobby={museum.returnToLobby}
        onSelectExhibit={museum.selectExhibit}
        onStartExperience={museum.startExperience}
        onStartQuiz={museum.startQuiz}
        phase={museum.phase}
        progressPercent={museum.progressPercent}
        quizFeedback={museum.quizFeedback}
        score={museum.score}
        support={xrSupport}
        xrError={xrError}
      />

      <HistoryMuseumScene
        activeArtifactId={museum.activeArtifactId}
        activeExhibitId={museum.activeExhibit?.id ?? null}
        completedExhibitIds={museum.completedExhibitIds}
        exhibits={museum.exhibits}
        onInspectArtifact={museum.inspectArtifact}
        onSelectExhibit={museum.selectExhibit}
        onSessionStateChange={setIsInXRSession}
        store={xrStore}
      />
    </div>
  )
}

export function HistoryMuseumCover({ highlighted = false }: GameCoverProps) {
  return (
    <div className={`cover cover-history-museum ${highlighted ? 'cover-highlighted' : ''}`}>
      <div className="cover-history-arch" />
      <div className="cover-history-tiles">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="cover-history-orb" />
      <div className="cover-history-pedestal" />
    </div>
  )
}
