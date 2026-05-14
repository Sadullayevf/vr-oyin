import type { GameDefinition } from '../../data/games'
import type { PortalProgress } from '../../lib/portalStorage'
import { GameCard } from './GameCard'

interface GameGridProps {
  games: GameDefinition[]
  progress: PortalProgress
}

export function GameGrid({ games, progress }: GameGridProps) {
  return (
    <section className="game-grid">
      {games.map((game) => (
        <GameCard
          bestScore={progress.bestScores[game.slug]}
          game={game}
          isLastPlayed={progress.lastPlayedGame === game.slug}
          key={game.id}
          wasPlayed={progress.playedGames.includes(game.slug)}
        />
      ))}
    </section>
  )
}
