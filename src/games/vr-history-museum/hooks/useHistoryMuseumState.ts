import { useCallback, useMemo, useState } from 'react'
import { museumExhibits, type MuseumExhibit } from '../../../data/museumExhibits'

export type MuseumPhase = 'idle' | 'exploring' | 'quiz' | 'overview' | 'completed'

interface QuizFeedback {
  correct: boolean
  message: string
}

interface UseHistoryMuseumStateResult {
  exhibits: MuseumExhibit[]
  phase: MuseumPhase
  score: number
  activeExhibit: MuseumExhibit | null
  activeArtifactId: string | null
  completedExhibitIds: string[]
  inspectedArtifacts: Record<string, string[]>
  progressPercent: number
  quizFeedback: QuizFeedback | null
  startExperience: () => void
  selectExhibit: (exhibitId: string) => void
  inspectArtifact: (artifactId: string) => void
  startQuiz: () => void
  answerQuiz: (optionId: string) => void
  restartExhibit: () => void
  restartMuseum: () => void
  returnToLobby: () => void
}

const ARTIFACT_SCORE = 5
const QUIZ_SCORE = 25
const EXHIBIT_COMPLETION_SCORE = 15

export function useHistoryMuseumState(): UseHistoryMuseumStateResult {
  const [phase, setPhase] = useState<MuseumPhase>('idle')
  const [score, setScore] = useState(0)
  const [activeExhibitId, setActiveExhibitId] = useState<string | null>(null)
  const [activeArtifactId, setActiveArtifactId] = useState<string | null>(null)
  const [completedExhibitIds, setCompletedExhibitIds] = useState<string[]>([])
  const [inspectedArtifacts, setInspectedArtifacts] = useState<Record<string, string[]>>({})
  const [quizFeedback, setQuizFeedback] = useState<QuizFeedback | null>(null)

  const activeExhibit = useMemo(
    () => museumExhibits.find((exhibit) => exhibit.id === activeExhibitId) ?? null,
    [activeExhibitId],
  )

  const progressPercent = Math.round((completedExhibitIds.length / museumExhibits.length) * 100)

  const startExperience = useCallback(() => {
    setPhase('overview')
    setQuizFeedback(null)
    setActiveArtifactId(null)
  }, [])

  const selectExhibit = useCallback((exhibitId: string) => {
    setActiveExhibitId(exhibitId)
    setActiveArtifactId(null)
    setQuizFeedback(null)
    setPhase('exploring')
  }, [])

  const inspectArtifact = useCallback(
    (artifactId: string) => {
      if (!activeExhibit) {
        return
      }

      const alreadyInspected = inspectedArtifacts[activeExhibit.id]?.includes(artifactId) ?? false

      if (!alreadyInspected) {
        setScore((current) => current + ARTIFACT_SCORE)
      }

      setInspectedArtifacts((current) => ({
        ...current,
        [activeExhibit.id]: alreadyInspected
          ? current[activeExhibit.id] ?? []
          : [...(current[activeExhibit.id] ?? []), artifactId],
      }))

      setActiveArtifactId(artifactId)
      setQuizFeedback(null)
      setPhase('exploring')
    },
    [activeExhibit, inspectedArtifacts],
  )

  const startQuiz = useCallback(() => {
    if (!activeExhibit) {
      return
    }

    setQuizFeedback(null)
    setPhase('quiz')
  }, [activeExhibit])

  const answerQuiz = useCallback(
    (optionId: string) => {
      if (!activeExhibit) {
        return
      }

      const question = activeExhibit.quiz
      const answeredCorrectly = optionId === question.correctOptionId
      const alreadyCompleted = completedExhibitIds.includes(activeExhibit.id)
      const nextCompletedIds = alreadyCompleted
        ? completedExhibitIds
        : [...completedExhibitIds, activeExhibit.id]

      let delta = 0

      if (answeredCorrectly) {
        delta += QUIZ_SCORE
      }

      if (!alreadyCompleted) {
        delta += EXHIBIT_COMPLETION_SCORE
      }

      if (delta > 0) {
        setScore((current) => current + delta)
      }

      if (!alreadyCompleted) {
        setCompletedExhibitIds(nextCompletedIds)
      }

      setQuizFeedback({
        correct: answeredCorrectly,
        message: answeredCorrectly
          ? `To'g'ri. ${question.explanation}`
          : `Uncha emas. ${question.explanation}`,
      })
      setActiveArtifactId(null)
      setPhase(nextCompletedIds.length === museumExhibits.length ? 'completed' : 'overview')
    },
    [activeExhibit, completedExhibitIds],
  )

  const restartExhibit = useCallback(() => {
    if (!activeExhibitId) {
      return
    }

    setActiveArtifactId(null)
    setQuizFeedback(null)
    setPhase('exploring')
  }, [activeExhibitId])

  const returnToLobby = useCallback(() => {
    setActiveExhibitId(null)
    setActiveArtifactId(null)
    setPhase(completedExhibitIds.length === museumExhibits.length ? 'completed' : 'overview')
  }, [completedExhibitIds])

  const restartMuseum = useCallback(() => {
    setPhase('idle')
    setScore(0)
    setActiveExhibitId(null)
    setActiveArtifactId(null)
    setCompletedExhibitIds([])
    setInspectedArtifacts({})
    setQuizFeedback(null)
  }, [])

  return {
    activeArtifactId,
    activeExhibit,
    answerQuiz,
    completedExhibitIds,
    exhibits: museumExhibits,
    inspectArtifact,
    inspectedArtifacts,
    phase,
    progressPercent,
    quizFeedback,
    restartExhibit,
    restartMuseum,
    returnToLobby,
    score,
    selectExhibit,
    startExperience,
    startQuiz,
  }
}
