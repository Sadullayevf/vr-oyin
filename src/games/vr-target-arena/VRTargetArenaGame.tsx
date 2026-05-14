import { createXRStore } from '@react-three/xr'
import { useEffect, useState } from 'react'
import { XRModeButtons } from '../../components/shared/XRModeButtons'
import type { GameCoverProps, GameRuntimeProps } from '../../data/games'
import { detectXRSupport, getInitialXRSupport } from '../../lib/xrSupport'
import { TargetArenaCanvas } from './TargetArenaCanvas'
import { TargetArenaUI } from './TargetArenaUI'
import { useTargetArenaState } from './useTargetArenaState'

export function VRTargetArenaGame({ onReportScore }: GameRuntimeProps) {
  const game = useTargetArenaState()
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
    if (game.finalScore !== null) {
      onReportScore?.(game.finalScore)
    }
  }, [game.finalScore, onReportScore])

  return (
    <div className="arena-shell">
      <XRModeButtons onError={setXrError} store={xrStore} support={xrSupport} />

      <TargetArenaUI
        finalScore={game.finalScore}
        isInXRSession={isInXRSession}
        onRestart={game.restartGame}
        onStart={game.startGame}
        phase={game.phase}
        remainingSeconds={game.remainingSeconds}
        score={game.score}
        support={xrSupport}
        xrError={xrError}
      />

      <TargetArenaCanvas
        onHitTarget={game.hitTarget}
        onPlayerAnchorChange={game.setPlayerAnchor}
        onSessionStateChange={setIsInXRSession}
        phase={game.phase}
        store={xrStore}
        targets={game.targets}
      />
    </div>
  )
}

export function TargetArenaCover({ highlighted = false }: GameCoverProps) {
  return (
    <div className={`cover cover-target-arena ${highlighted ? 'cover-highlighted' : ''}`}>
      <div className="cover-target-arena-grid" />
      <div className="cover-target-arena-ring cover-target-arena-ring-large" />
      <div className="cover-target-arena-ring cover-target-arena-ring-small" />
      <div className="cover-target-arena-orb cover-target-arena-orb-a" />
      <div className="cover-target-arena-orb cover-target-arena-orb-b" />
      <div className="cover-target-arena-orb cover-target-arena-orb-c" />
    </div>
  )
}
