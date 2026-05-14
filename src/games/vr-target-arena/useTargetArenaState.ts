import { useCallback, useEffect, useRef, useState } from 'react'

export type ArenaGamePhase = 'idle' | 'playing' | 'gameOver'

export interface ArenaPlayerAnchor {
  position: [number, number, number]
  forward: [number, number, number]
  right: [number, number, number]
}

export interface ArenaTargetData {
  id: number
  position: [number, number, number]
  size: number
  colorIndex: number
  spawnedAt: number
  hitAt: number | null
  bobOffset: number
  spinSpeed: number
}

interface UseTargetArenaStateResult {
  phase: ArenaGamePhase
  score: number
  finalScore: number | null
  remainingSeconds: number
  targets: ArenaTargetData[]
  startGame: () => void
  restartGame: () => void
  hitTarget: (id: number) => void
  setPlayerAnchor: (anchor: ArenaPlayerAnchor) => void
}

const GAME_DURATION_MS = 60_000
const HIT_DESPAWN_MS = 220
const MAX_TARGETS = 7
const SPAWN_INTERVAL_MS = 900
const TARGET_LIFETIME_MS = 8_000
const GAME_SEED = 20260406

const INITIAL_ANCHOR: ArenaPlayerAnchor = {
  forward: [0, 0, -1],
  position: [0, 1.6, 6],
  right: [1, 0, 0],
}

export function useTargetArenaState(): UseTargetArenaStateResult {
  const [phase, setPhase] = useState<ArenaGamePhase>('idle')
  const [score, setScore] = useState(0)
  const [finalScore, setFinalScore] = useState<number | null>(null)
  const [remainingMs, setRemainingMs] = useState(GAME_DURATION_MS)
  const [targets, setTargets] = useState<ArenaTargetData[]>([])

  const anchorRef = useRef<ArenaPlayerAnchor>(INITIAL_ANCHOR)
  const endTimeRef = useRef<number | null>(null)
  const nextIdRef = useRef(1)
  const resolvedTargetIdsRef = useRef(new Set<number>())
  const rngRef = useRef(createSeededRandom(GAME_SEED))
  const scoreRef = useRef(0)

  const updateScore = useCallback((updater: number | ((current: number) => number)) => {
    setScore((current) => {
      const nextScore = typeof updater === 'function' ? updater(current) : updater
      scoreRef.current = nextScore
      return nextScore
    })
  }, [])

  const resetRound = useCallback(() => {
    endTimeRef.current = null
    nextIdRef.current = 1
    resolvedTargetIdsRef.current.clear()
    rngRef.current = createSeededRandom(GAME_SEED)
    updateScore(0)
    setFinalScore(null)
    setRemainingMs(GAME_DURATION_MS)
    setTargets([])
  }, [updateScore])

  const finishGame = useCallback(() => {
    endTimeRef.current = null
    resolvedTargetIdsRef.current.clear()
    setRemainingMs(0)
    setTargets([])
    setFinalScore(scoreRef.current)
    setPhase('gameOver')
  }, [])

  const startGame = useCallback(() => {
    resetRound()
    endTimeRef.current = performance.now() + GAME_DURATION_MS
    setPhase('playing')
  }, [resetRound])

  const restartGame = useCallback(() => {
    startGame()
  }, [startGame])

  const hitTarget = useCallback(
    (id: number) => {
      if (phase !== 'playing' || resolvedTargetIdsRef.current.has(id)) {
        return
      }

      resolvedTargetIdsRef.current.add(id)
      updateScore((current) => current + 1)

      setTargets((currentTargets) =>
        currentTargets.map((target) =>
          target.id === id && target.hitAt === null
            ? {
                ...target,
                hitAt: performance.now(),
              }
            : target,
        ),
      )
    },
    [phase, updateScore],
  )

  const setPlayerAnchor = useCallback((anchor: ArenaPlayerAnchor) => {
    anchorRef.current = anchor
  }, [])

  useEffect(() => {
    if (phase !== 'playing') {
      return
    }

    const tick = () => {
      const endTime = endTimeRef.current

      if (endTime === null) {
        return
      }

      const nextRemainingMs = Math.max(0, endTime - performance.now())
      setRemainingMs(nextRemainingMs)

      if (nextRemainingMs <= 0) {
        finishGame()
      }
    }

    tick()
    const intervalId = window.setInterval(tick, 100)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [finishGame, phase])

  useEffect(() => {
    if (phase !== 'playing') {
      return
    }

    const spawnTarget = () => {
      setTargets((currentTargets) => {
        const activeTargets = currentTargets.filter((target) => target.hitAt === null)

        if (activeTargets.length >= MAX_TARGETS) {
          return currentTargets
        }

        return [
          ...currentTargets,
          buildTarget(anchorRef.current, rngRef.current, nextIdRef.current++),
        ]
      })
    }

    spawnTarget()
    const intervalId = window.setInterval(spawnTarget, SPAWN_INTERVAL_MS)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [phase])

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const now = performance.now()

      setTargets((currentTargets) =>
        currentTargets.filter((target) => {
          if (target.hitAt !== null) {
            return now - target.hitAt < HIT_DESPAWN_MS
          }

          return phase === 'playing' && now - target.spawnedAt < TARGET_LIFETIME_MS
        }),
      )
    }, 100)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [phase])

  return {
    finalScore,
    hitTarget,
    phase,
    remainingSeconds: Math.ceil(remainingMs / 1000),
    restartGame,
    score,
    setPlayerAnchor,
    startGame,
    targets,
  }
}

function buildTarget(
  anchor: ArenaPlayerAnchor,
  nextRandom: () => number,
  id: number,
): ArenaTargetData {
  const forward = normalizeHorizontal(anchor.forward)
  const right = normalizeHorizontal(anchor.right)
  const distance = range(nextRandom, 4.5, 8.5)
  const lateral = range(nextRandom, -2.7, 2.7)
  const vertical = range(nextRandom, -0.25, 1.45)
  const baseY = clamp(anchor.position[1] + vertical, 1.1, 3.6)

  return {
    bobOffset: range(nextRandom, 0, Math.PI * 2),
    colorIndex: Math.floor(range(nextRandom, 0, 3)),
    hitAt: null,
    id,
    position: [
      anchor.position[0] + forward[0] * distance + right[0] * lateral,
      baseY,
      anchor.position[2] + forward[2] * distance + right[2] * lateral,
    ],
    size: range(nextRandom, 0.78, 1.12),
    spawnedAt: performance.now(),
    spinSpeed: range(nextRandom, 0.7, 1.8),
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function createSeededRandom(seed: number) {
  let value = seed % 2147483647

  if (value <= 0) {
    value += 2147483646
  }

  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

function normalizeHorizontal(vector: [number, number, number]): [number, number, number] {
  const length = Math.hypot(vector[0], vector[2]) || 1
  return [vector[0] / length, 0, vector[2] / length]
}

function range(nextRandom: () => number, min: number, max: number) {
  return min + (max - min) * nextRandom()
}
