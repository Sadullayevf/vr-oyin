import { createXRStore } from '@react-three/xr'
import { useEffect, useState } from 'react'
import { XRModeButtons } from '../../components/shared/XRModeButtons'
import type { GameCoverProps, GameRuntimeProps } from '../../data/games'
import { detectXRSupport, getInitialXRSupport } from '../../lib/xrSupport'
import { AnatomyLabScene } from './AnatomyLabScene'
import { AnatomyLabUI } from './AnatomyLabUI'
import { useAnatomyState } from './hooks/useAnatomyState'

export function AnatomyLabGame({ onReportScore }: GameRuntimeProps) {
  const anatomy = useAnatomyState()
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
    onReportScore?.(Math.max(anatomy.savedProgress.bestQuizScore, anatomy.quizScore))
  }, [anatomy.quizScore, anatomy.savedProgress.bestQuizScore, onReportScore])

  return (
    <div className="anatomy-shell">
      <XRModeButtons onError={setXrError} showAR={false} store={xrStore} support={xrSupport} />

      <AnatomyLabUI
        focusMode={anatomy.focusMode}
        isInXRSession={isInXRSession}
        layer={anatomy.layer}
        mode={anatomy.mode}
        onResetSelection={anatomy.resetSelection}
        onRestartQuiz={anatomy.restartQuiz}
        onSelectOrgan={anatomy.selectOrgan}
        onSetLayer={anatomy.setLayer}
        onSetMode={anatomy.setMode}
        onToggleFocusMode={anatomy.toggleFocusMode}
        organs={anatomy.organs}
        quizFeedback={anatomy.quizFeedback}
        quizScore={anatomy.quizScore}
        quizStep={anatomy.quizStep}
        quizTarget={anatomy.quizTarget}
        quizTotal={anatomy.quizTotal}
        savedProgress={anatomy.savedProgress}
        selectedOrgan={anatomy.selectedOrgan}
        support={xrSupport}
        xrError={xrError}
      />

      <AnatomyLabScene
        focusMode={anatomy.focusMode}
        layer={anatomy.layer}
        onSelectOrgan={anatomy.selectOrgan}
        onSessionStateChange={setIsInXRSession}
        organs={anatomy.organs}
        selectedOrganId={anatomy.selectedOrganId}
        store={xrStore}
      />
    </div>
  )
}

export function AnatomyLabCover({ highlighted = false }: GameCoverProps) {
  return (
    <div className={`cover cover-anatomy-lab ${highlighted ? 'cover-highlighted' : ''}`}>
      <div className="cover-anatomy-ring" />
      <div className="cover-anatomy-shell" />
      <div className="cover-anatomy-brain" />
      <div className="cover-anatomy-heart" />
      <div className="cover-anatomy-lung cover-anatomy-lung-left" />
      <div className="cover-anatomy-lung cover-anatomy-lung-right" />
    </div>
  )
}
