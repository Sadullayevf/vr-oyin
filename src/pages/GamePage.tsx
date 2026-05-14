import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { BackToHubButton } from '../components/layout/BackToHubButton'
import { getGameBySlug } from '../data/games'
import { markGamePlayed, saveBestScore } from '../lib/portalStorage'
import { NotFoundPage } from './NotFoundPage'

export function GamePage() {
  const { slug } = useParams()
  const game = getGameBySlug(slug)

  useEffect(() => {
    if (game) {
      markGamePlayed(game.slug)
    }
  }, [game])

  if (!game) {
    return <NotFoundPage />
  }

  const GameComponent = game.component

  return (
    <div className="game-route-shell">
      <BackToHubButton />
      <GameComponent onReportScore={(score) => saveBestScore(game.slug, score)} />
    </div>
  )
}
