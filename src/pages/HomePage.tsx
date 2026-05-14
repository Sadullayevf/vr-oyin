import { useEffect, useMemo, useState } from 'react'
import { GameGrid } from '../components/hub/GameGrid'
import { Hero } from '../components/hub/Hero'
import { AppShell } from '../components/layout/AppShell'
import { games } from '../data/games'
import { readPortalProgress, type PortalProgress } from '../lib/portalStorage'

export function HomePage() {
  const [progress, setProgress] = useState<PortalProgress>(() => readPortalProgress())

  useEffect(() => {
    setProgress(readPortalProgress())
  }, [])

  const lastPlayedTitle = useMemo(
    () => games.find((game) => game.slug === progress.lastPlayedGame)?.title ?? null,
    [progress.lastPlayedGame],
  )

  return (
    <AppShell>
      <Hero games={games} lastPlayedTitle={lastPlayedTitle} playedCount={progress.playedGames.length} />
      <GameGrid games={games} progress={progress} />
    </AppShell>
  )
}
