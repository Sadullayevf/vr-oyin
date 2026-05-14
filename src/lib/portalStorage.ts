export interface PortalProgress {
  lastPlayedGame: string | null
  playedGames: string[]
  bestScores: Record<string, number>
}

const STORAGE_KEY = 'immersive-worlds-hub-progress'

const DEFAULT_PROGRESS: PortalProgress = {
  bestScores: {},
  lastPlayedGame: null,
  playedGames: [],
}

export function readPortalProgress(): PortalProgress {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return DEFAULT_PROGRESS
    }

    const parsed = JSON.parse(raw) as Partial<PortalProgress>

    return {
      bestScores: parsed.bestScores ?? {},
      lastPlayedGame: parsed.lastPlayedGame ?? null,
      playedGames: parsed.playedGames ?? [],
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function markGamePlayed(slug: string) {
  const progress = readPortalProgress()
  const playedGames = progress.playedGames.includes(slug)
    ? progress.playedGames
    : [...progress.playedGames, slug]

  writePortalProgress({
    ...progress,
    lastPlayedGame: slug,
    playedGames,
  })
}

export function saveBestScore(slug: string, score: number) {
  const progress = readPortalProgress()
  const previous = progress.bestScores[slug] ?? 0

  if (score <= previous) {
    return
  }

  writePortalProgress({
    ...progress,
    bestScores: {
      ...progress.bestScores,
      [slug]: score,
    },
  })
}

function writePortalProgress(progress: PortalProgress) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}
