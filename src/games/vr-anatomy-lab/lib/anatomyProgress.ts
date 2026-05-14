export interface AnatomyProgress {
  bestQuizScore: number
  completedQuizSessions: number
  discoveredOrgans: string[]
}

const STORAGE_KEY = 'vr-anatomy-lab-progress'

const DEFAULT_PROGRESS: AnatomyProgress = {
  bestQuizScore: 0,
  completedQuizSessions: 0,
  discoveredOrgans: [],
}

export function readAnatomyProgress(): AnatomyProgress {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return DEFAULT_PROGRESS
    }

    const parsed = JSON.parse(raw) as Partial<AnatomyProgress>

    return {
      bestQuizScore: parsed.bestQuizScore ?? 0,
      completedQuizSessions: parsed.completedQuizSessions ?? 0,
      discoveredOrgans: parsed.discoveredOrgans ?? [],
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function recordOrganDiscovery(organId: string) {
  const progress = readAnatomyProgress()

  if (progress.discoveredOrgans.includes(organId)) {
    return progress
  }

  const nextProgress = {
    ...progress,
    discoveredOrgans: [...progress.discoveredOrgans, organId],
  }

  writeAnatomyProgress(nextProgress)
  return nextProgress
}

export function recordQuizResult(score: number) {
  const progress = readAnatomyProgress()
  const nextProgress = {
    bestQuizScore: Math.max(progress.bestQuizScore, score),
    completedQuizSessions: progress.completedQuizSessions + 1,
    discoveredOrgans: progress.discoveredOrgans,
  }

  writeAnatomyProgress(nextProgress)
  return nextProgress
}

function writeAnatomyProgress(progress: AnatomyProgress) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}
