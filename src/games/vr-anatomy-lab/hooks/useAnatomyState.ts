import { useCallback, useMemo, useState } from 'react'
import { anatomyOrgans } from '../../../data/anatomyOrgans'
import {
  readAnatomyProgress,
  recordOrganDiscovery,
  recordQuizResult,
  type AnatomyProgress,
} from '../lib/anatomyProgress'

export type AnatomyMode = 'explore' | 'layers' | 'quiz'
export type AnatomyLayer = 'external' | 'skeletal' | 'muscular' | 'organs' | 'selected'

const QUIZ_SEQUENCE = anatomyOrgans.map((organ) => organ.id)

export function useAnatomyState() {
  const [mode, setModeState] = useState<AnatomyMode>('explore')
  const [layer, setLayerState] = useState<AnatomyLayer>('organs')
  const [selectedOrganId, setSelectedOrganId] = useState<string | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [quizScore, setQuizScore] = useState(0)
  const [quizStep, setQuizStep] = useState(0)
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null)
  const [savedProgress, setSavedProgress] = useState<AnatomyProgress>(() => readAnatomyProgress())

  const selectedOrgan = useMemo(
    () => anatomyOrgans.find((organ) => organ.id === selectedOrganId) ?? null,
    [selectedOrganId],
  )

  const quizTarget =
    mode === 'quiz' ? anatomyOrgans.find((organ) => organ.id === QUIZ_SEQUENCE[quizStep]) ?? null : null

  const setMode = useCallback((nextMode: AnatomyMode) => {
    setModeState(nextMode)
    setSelectedOrganId(null)
    setFocusMode(false)
    setQuizFeedback(null)

    if (nextMode === 'explore') {
      setLayerState('organs')
      return
    }

    if (nextMode === 'layers') {
      setLayerState('external')
      return
    }

    setLayerState('organs')
    setQuizScore(0)
    setQuizStep(0)
  }, [])

  const setLayer = useCallback((nextLayer: AnatomyLayer) => {
    setLayerState(nextLayer)

    if (nextLayer !== 'selected') {
      setFocusMode(false)
    }
  }, [])

  const resetSelection = useCallback(() => {
    setSelectedOrganId(null)
    setFocusMode(false)
    setQuizFeedback(null)

    if (mode !== 'layers') {
      setLayerState('organs')
    }
  }, [mode])

  const selectOrgan = useCallback(
    (organId: string) => {
      const organ = anatomyOrgans.find((item) => item.id === organId)

      if (!organ) {
        return
      }

      setSelectedOrganId(organId)
      setSavedProgress(recordOrganDiscovery(organId))

      if (mode === 'quiz') {
        const correct = organId === QUIZ_SEQUENCE[quizStep]

        if (!correct) {
          setQuizFeedback(
            `${organ.titleUz} tanlandi. Topshiriqdagi organni topish uchun yana urinib ko'ring.`,
          )
          return
        }

        const nextScore = quizScore + 1
        const nextStep = quizStep + 1

        setQuizScore(nextScore)
        setQuizFeedback(`${organ.titleUz} to'g'ri topildi. Juda yaxshi.`)
        setLayerState('selected')
        setFocusMode(true)

        if (nextStep >= QUIZ_SEQUENCE.length) {
          setSavedProgress(recordQuizResult(nextScore))
          setModeState('explore')
          setQuizStep(0)
          return
        }

        setQuizStep(nextStep)
        return
      }

      setQuizFeedback(null)
      setLayerState('selected')
      setFocusMode(true)
    },
    [mode, quizScore, quizStep],
  )

  const toggleFocusMode = useCallback(() => {
    if (!selectedOrganId) {
      return
    }

    setFocusMode((current) => {
      const nextFocus = !current
      setLayerState(nextFocus ? 'selected' : 'organs')
      return nextFocus
    })
  }, [selectedOrganId])

  const restartQuiz = useCallback(() => {
    setModeState('quiz')
    setLayerState('organs')
    setSelectedOrganId(null)
    setFocusMode(false)
    setQuizScore(0)
    setQuizStep(0)
    setQuizFeedback(null)
  }, [])

  return {
    focusMode,
    layer,
    mode,
    organs: anatomyOrgans,
    quizFeedback,
    quizScore,
    quizStep,
    quizTarget,
    quizTotal: QUIZ_SEQUENCE.length,
    resetSelection,
    restartQuiz,
    savedProgress,
    selectOrgan,
    selectedOrgan,
    selectedOrganId,
    setLayer,
    setMode,
    toggleFocusMode,
  }
}
