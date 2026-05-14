import type { MuseumQuizQuestion } from '../../data/museumExhibits'

interface QuizPanelProps {
  exhibitTitle: string
  question: MuseumQuizQuestion
  onAnswer: (optionId: string) => void
}

export function QuizPanel({ exhibitTitle, question, onAnswer }: QuizPanelProps) {
  return (
    <div className="museum-quiz-panel">
      <p className="eyebrow">Test savoli</p>
      <h3>{exhibitTitle}</h3>
      <p>{question.prompt}</p>

      <div className="museum-quiz-options">
        {question.options.map((option) => (
          <button
            className="museum-option-button"
            key={option.id}
            onClick={() => onAnswer(option.id)}
            type="button"
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  )
}
