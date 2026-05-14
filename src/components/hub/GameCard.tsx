import { Link } from 'react-router-dom'
import type { GameDefinition } from '../../data/games'

interface GameCardProps {
  game: GameDefinition
  isLastPlayed: boolean
  wasPlayed: boolean
  bestScore?: number
}

export function GameCard({ game, isLastPlayed, wasPlayed, bestScore }: GameCardProps) {
  const Cover = game.cover

  return (
    <article className={`game-card ${isLastPlayed ? 'game-card-highlighted' : ''}`}>
      <div className="game-card-cover">
        <Cover highlighted={isLastPlayed} />
      </div>

      <div className="game-card-body">
        <div className="game-card-meta">
          <span className="game-card-category">{game.category}</span>
          {game.statusLabel && <span className="game-card-status">{game.statusLabel}</span>}
          {isLastPlayed && <span className="game-card-recent">So'nggi o'ynalgan</span>}
        </div>

        <h2>{game.title}</h2>
        <p className="game-card-subtitle">{game.subtitle}</p>
        <p className="game-card-description">{game.description}</p>

        <div className="game-card-flags">
          <span>{game.supportsVR ? "VR qo'llab-quvvatlanadi" : 'VR mavjud emas'}</span>
          <span>{game.supportsDesktop ? 'Kompyuter rejimi bor' : 'Faqat VR qurilma'}</span>
          {wasPlayed && <span>Avval o'ynalgan</span>}
          {typeof bestScore === 'number' && <span>Eng yaxshi natija: {bestScore}</span>}
        </div>

        <Link className="hub-primary-button" to={game.routePath}>
          O'ynash
        </Link>
      </div>
    </article>
  )
}
