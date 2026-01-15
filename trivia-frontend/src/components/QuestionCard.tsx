import { useState, useEffect } from 'react'
import type { TriviaQuestion } from '../types/trivia'

interface QuestionCardProps {
  question: TriviaQuestion;
  onAnswerSubmit: (answer: string) => void;
  questionNumber: number;
}

export default function QuestionCard({ question, onAnswerSubmit, questionNumber }: QuestionCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [allAnswers, setAllAnswers] = useState<string[]>([])

  // Shuffle answers for multiple choice questions only once when question changes
  useEffect(() => {
    if (question.type === 'multiple') {
      const shuffled = [...question.incorrect_answers, question.correct_answer].sort(() => Math.random() - 0.5)
      setAllAnswers(shuffled)
    } else {
      setAllAnswers(['True', 'False'])
    }
    // Reset state when question changes
    setSelectedAnswer(null)
    setShowFeedback(false)
    setSubmitted(false)
  }, [question.question])

  const handleAnswerSelect = (answer: string) => {
    if (!submitted) {
      setSelectedAnswer(answer)
    }
  }

  const handleSubmit = () => {
    if (selectedAnswer && !submitted) {
      setSubmitted(true)
      setShowFeedback(true)

      setTimeout(() => {
        onAnswerSubmit(selectedAnswer)
        setSelectedAnswer(null)
        setShowFeedback(false)
        setSubmitted(false)
      }, 2500) // Show feedback for 2.5 seconds
    }
  }

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-600 text-white'
      case 'medium': return 'bg-yellow-600 text-white'
      case 'hard': return 'bg-red-600 text-white'
      default: return 'bg-blue-600 text-white'
    }
  }

  const isCorrectAnswer = (answer: string) => answer === question.correct_answer

  return (
    <div className="w-full max-w-4xl bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50">
      <div className="p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full">Question {questionNumber}</div>
            <div className={`px-3 py-1 text-sm font-semibold rounded-full ${getDifficultyBadge(question.difficulty)}`}>
              {question.difficulty.toUpperCase()}
            </div>
          </div>
          <div className="px-3 py-1 bg-slate-700 text-slate-200 text-sm font-medium rounded-full border border-slate-600">{question.category}</div>
        </div>

        <div className="text-xl font-semibold mb-6 text-slate-100 leading-relaxed">
          {question.question}
        </div>

        <div className="space-y-3 mb-6">
          {allAnswers.map((answer, index) => {
            const isSelected = selectedAnswer === answer
            const isCorrect = isCorrectAnswer(answer)
            const isIncorrect = showFeedback && isSelected && !isCorrect

            let buttonClass = 'w-full p-4 rounded-xl border border-slate-600 text-left transition-all duration-200 transform hover:scale-[1.02] disabled:hover:scale-100'

            if (isSelected && !showFeedback) {
              buttonClass += ' bg-blue-600 border-blue-500 text-white shadow-lg'
            } else if (showFeedback && isCorrect) {
              buttonClass += ' bg-green-600 border-green-500 text-white shadow-lg'
            } else if (isIncorrect) {
              buttonClass += ' bg-red-600 border-red-500 text-white shadow-lg'
            } else {
              buttonClass += ' bg-slate-700 hover:bg-slate-600 text-slate-100 hover:border-slate-500'
            }

            return (
              <button
                key={index}
                className={buttonClass}
                onClick={() => handleAnswerSelect(answer)}
                disabled={submitted}
              >
                <div className="flex items-center gap-4 w-full">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center font-bold text-slate-200">
                    {question.type === 'boolean'
                      ? (answer === 'True' ? '✓' : '✗')
                      : String.fromCharCode(65 + index)
                    }
                  </div>
                  <span className="flex-1 text-left">{answer}</span>
                  {showFeedback && isCorrect && (
                    <div className="text-green-400 text-xl">✅</div>
                  )}
                  {isIncorrect && (
                    <div className="text-red-400 text-xl">❌</div>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {showFeedback && (
          <div className={`alert ${isCorrectAnswer(selectedAnswer || '') ? 'alert-success' : 'alert-error'} mb-4`}>
            <div className="flex items-center gap-2">
              {isCorrectAnswer(selectedAnswer || '') ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-bold">🎉 Correct! Great job!</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <div className="font-bold">❌ Incorrect!</div>
                    <div className="text-sm">The correct answer was: <strong>{question.correct_answer}</strong></div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {selectedAnswer && !submitted && (
          <div className="flex justify-center">
            <button
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
              onClick={handleSubmit}
            >
              ✨ Submit Answer
            </button>
          </div>
        )}
      </div>
    </div>
  )
}