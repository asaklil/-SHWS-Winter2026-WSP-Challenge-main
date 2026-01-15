import { useState, useEffect, useRef } from 'react'
import type { GameState, TriviaQuestion } from '../types/trivia'
import { triviaApi } from '../api/triviaApi'
import QuestionCard from './QuestionCard'
import GameProgress from './GameProgress'

interface TriviaGameProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  onGameComplete: () => void;
}

export default function TriviaGame({ gameState, setGameState, onGameComplete }: TriviaGameProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startTime, setStartTime] = useState<number>(Date.now())
  const hasFetched = useRef(false)

  useEffect(() => {
    const fetchQuestions = async () => {
      if (gameState.questions.length === 0 && !hasFetched.current) {
        hasFetched.current = true
        try {
          setLoading(true)
          setError(null)
          const { questions } = await triviaApi.getQuestions(gameState.settings, gameState.sessionToken)
          setGameState({
            ...gameState,
            questions,
            totalQuestions: questions.length
          })
        } catch (err) {
          console.error('Failed to fetch questions:', err)
          setError(err instanceof Error ? err.message : 'Failed to load questions')
        } finally {
          setLoading(false)
        }
      } else if (gameState.questions.length > 0) {
        setLoading(false)
      }
    }

    fetchQuestions()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAnswerSubmit = async (selectedAnswer: string) => {
    const currentQuestion = gameState.questions[gameState.currentQuestionIndex]
    const isCorrect = selectedAnswer === currentQuestion.correct_answer
    const timeTaken = Math.floor((Date.now() - startTime) / 1000)

    try {
      const scoreResult = await triviaApi.calculateScore(
        currentQuestion.difficulty,
        isCorrect,
        timeTaken
      )

      const newAnswer = {
        questionIndex: gameState.currentQuestionIndex,
        selectedAnswer,
        isCorrect,
        points: scoreResult.points
      }

      const newGameState = {
        ...gameState,
        score: gameState.score + scoreResult.points,
        correctAnswers: gameState.correctAnswers + (isCorrect ? 1 : 0),
        answers: [...gameState.answers, newAnswer],
        currentQuestionIndex: gameState.currentQuestionIndex + 1
      }

      if (newGameState.currentQuestionIndex >= gameState.questions.length) {
        newGameState.gameComplete = true
        setGameState(newGameState)
        onGameComplete()
      } else {
        setGameState(newGameState)
        setStartTime(Date.now()) // Reset timer for next question
      }
    } catch (err) {
      console.error('Failed to calculate score:', err)
      // Continue game even if scoring fails
      const newGameState = {
        ...gameState,
        correctAnswers: gameState.correctAnswers + (isCorrect ? 1 : 0),
        currentQuestionIndex: gameState.currentQuestionIndex + 1,
        answers: [...gameState.answers, {
          questionIndex: gameState.currentQuestionIndex,
          selectedAnswer,
          isCorrect,
          points: isCorrect ? (currentQuestion.difficulty === 'easy' ? 10 : currentQuestion.difficulty === 'medium' ? 20 : 30) : 0
        }]
      }

      if (newGameState.currentQuestionIndex >= gameState.questions.length) {
        newGameState.gameComplete = true
        setGameState(newGameState)
        onGameComplete()
      } else {
        setGameState(newGameState)
        setStartTime(Date.now())
      }
    }
  }

  if (loading) {
    return (
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body items-center text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <h2 className="card-title">Loading Questions...</h2>
          <p>Fetching your trivia challenge</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body items-center text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="card-title">Oops! Something went wrong</h2>
          <p className="text-center">{error}</p>
          <div className="card-actions">
            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestion = gameState.questions[gameState.currentQuestionIndex]

  if (!currentQuestion) {
    return <div>No questions available</div>
  }

  return (
    <div className="trivia-game">
      <GameProgress
        currentQuestion={gameState.currentQuestionIndex + 1}
        totalQuestions={gameState.totalQuestions}
        score={gameState.score}
        correctAnswers={gameState.correctAnswers}
      />

      <QuestionCard
        question={currentQuestion}
        onAnswerSubmit={handleAnswerSubmit}
        questionNumber={gameState.currentQuestionIndex + 1}
      />
    </div>
  )
}