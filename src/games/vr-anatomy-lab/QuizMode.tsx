import type { AnatomyOrgan } from '../../data/anatomyOrgans'

interface QuizModeProps {
  quizTarget: AnatomyOrgan | null
  quizScore: number
  quizStep: number
  quizTotal: number
  feedback: string | null
  bestScore: number
  completedSessions: number
  onRestartQuiz: () => void
}

export function QuizMode({
  quizTarget,
  quizScore,
  quizStep,
  quizTotal,
  feedback,
  bestScore,
  completedSessions,
  onRestartQuiz,
}: QuizModeProps) {
  return (
    <section className="anatomy-quiz-card">
      <p className="eyebrow">Test rejimi</p>

      <div className="anatomy-quiz-stats">
        <span>Ball: {quizScore}</span>
        <span>
          Qadam: {Math.min(quizStep + 1, quizTotal)}/{quizTotal}
        </span>
        <span>Eng yaxshi natija: {bestScore}</span>
        <span>Yakunlangan testlar: {completedSessions}</span>
      </div>

      <div className="anatomy-callout">
        <strong>{quizTarget?.quizPromptUz ?? "Test yakunlandi. Qayta boshlashingiz mumkin."}</strong>
        <p>To'g'ri organni tanlash uchun 3D modeldagi organ ustiga bosing.</p>
      </div>

      {feedback && <div className="anatomy-feedback">{feedback}</div>}

      <button className="game-action-button secondary" onClick={onRestartQuiz} type="button">
        Testni qayta boshlash
      </button>
    </section>
  )
}
