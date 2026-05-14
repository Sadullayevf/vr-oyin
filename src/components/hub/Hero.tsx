import type { GameDefinition } from '../../data/games'

interface HeroProps {
  games: GameDefinition[]
  playedCount: number
  lastPlayedTitle: string | null
}

export function Hero({ games, playedCount, lastPlayedTitle }: HeroProps) {
  return (
    <section className="hub-hero">
      <div className="hub-hero-copy">
        <p className="eyebrow">O'yinlar markazi</p>
        <h1>Bir portal ichida arkad arena, tarix muzeyi, anatomiya laboratoriyasi va premium Quyosh tizimi sayohatini ishga tushiring.</h1>
        <p className="hub-hero-text">
          Markaz avvalgi o'yinlarni to'liq saqlaydi, yangi ta'limiy dunyolarni qo'shadi va
          localStorage orqali so'nggi o'ynalgan tajriba hamda portal progressini eslab qoladi.
        </p>

        <div className="hub-hero-stats">
          <div className="hub-hero-stat">
            <span>O'rnatilgan o'yinlar</span>
            <strong>{games.length}</strong>
          </div>
          <div className="hub-hero-stat">
            <span>O'ynalgan</span>
            <strong>{playedCount}</strong>
          </div>
          <div className="hub-hero-stat">
            <span>So'nggi o'ynalgan</span>
            <strong>{lastPlayedTitle ?? "Hali yo'q"}</strong>
          </div>
        </div>
      </div>

      <div className="hub-hero-visual">
        <div className="hero-orbit hero-orbit-large" />
        <div className="hero-orbit hero-orbit-small" />
        <div className="hero-core">
          <span>VR</span>
          <strong>Markaz</strong>
        </div>
      </div>
    </section>
  )
}
