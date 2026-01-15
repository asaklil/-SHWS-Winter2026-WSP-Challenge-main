import type { GameState } from '../types/trivia'

interface GameCompleteProps {
  gameState: GameState;
  onRestart: () => void;
}

export default function GameComplete({ gameState, onRestart }: GameCompleteProps) {
  const accuracy = Math.round((gameState.correctAnswers / gameState.totalQuestions) * 100)
  const avgPointsPerQuestion = Math.round(gameState.score / gameState.totalQuestions)

  const getPerformanceMessage = () => {
    if (accuracy >= 90) return { message: "🏆 Outstanding! You're a trivia master!", alertClass: 'alert-success' }
    if (accuracy >= 80) return { message: "🎉 Excellent work! You really know your stuff!", alertClass: 'alert-success' }
    if (accuracy >= 70) return { message: "👍 Great job! You did really well!", alertClass: 'alert-info' }
    if (accuracy >= 60) return { message: "👌 Good effort! You're getting there!", alertClass: 'alert-warning' }
    if (accuracy >= 50) return { message: "😊 Not bad! Keep practicing!", alertClass: 'alert-warning' }
    return { message: "😅 Better luck next time! Practice makes perfect!", alertClass: 'alert-error' }
  }

  const performance = getPerformanceMessage()

  // Calculate category performance
  const categoryStats = gameState.answers.reduce((stats, answer) => {
    const question = gameState.questions[answer.questionIndex]
    const category = question.category

    if (!stats[category]) {
      stats[category] = { correct: 0, total: 0 }
    }

    stats[category].total++
    if (answer.isCorrect) {
      stats[category].correct++
    }

    return stats
  }, {} as Record<string, { correct: number; total: number }>)

  // Calculate difficulty performance
  const difficultyStats = gameState.answers.reduce((stats, answer) => {
    const question = gameState.questions[answer.questionIndex]
    const difficulty = question.difficulty

    if (!stats[difficulty]) {
      stats[difficulty] = { correct: 0, total: 0, points: 0 }
    }

    stats[difficulty].total++
    stats[difficulty].points += answer.points

    if (answer.isCorrect) {
      stats[difficulty].correct++
    }

    return stats
  }, {} as Record<string, { correct: number; total: number; points: number }>)

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'badge-success'
      case 'medium': return 'badge-warning'
      case 'hard': return 'badge-error'
      default: return 'badge-info'
    }
  }

  return (
    <div className="card w-full max-w-4xl bg-base-100 shadow-xl">
      <div className="card-body">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold mb-4">🎯 Game Complete!</h2>
          <div className={`alert ${performance.alertClass} text-lg font-semibold`}>
            <span>{performance.message}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="stat bg-base-200 border border-base-300 rounded-lg shadow-sm border-l-4 border-l-primary">
            <div className="stat-title text-base-content/60">Total Score</div>
            <div className="stat-value text-primary">{gameState.score}</div>
            <div className="stat-desc text-base-content/50">points earned</div>
          </div>

          <div className="stat bg-base-200 border border-base-300 rounded-lg shadow-sm border-l-4 border-l-info">
            <div className="stat-title text-base-content/60">Accuracy</div>
            <div className="stat-value text-info">{accuracy}%</div>
            <div className="stat-desc text-base-content/50">correct rate</div>
          </div>

          <div className="stat bg-base-200 border border-base-300 rounded-lg shadow-sm border-l-4 border-l-success">
            <div className="stat-title text-base-content/60">Correct</div>
            <div className="stat-value text-success">{gameState.correctAnswers}/{gameState.totalQuestions}</div>
            <div className="stat-desc text-base-content/50">answers right</div>
          </div>

          <div className="stat bg-base-200 border border-base-300 rounded-lg shadow-sm border-l-4 border-l-warning">
            <div className="stat-title text-base-content/60">Average</div>
            <div className="stat-value text-warning">{avgPointsPerQuestion}</div>
            <div className="stat-desc text-base-content/50">pts/question</div>
          </div>
        </div>

        {Object.keys(difficultyStats).length > 0 && (
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              📊 Difficulty Breakdown
            </h3>
            <div className="space-y-3">
              {Object.entries(difficultyStats).map(([difficulty, stats]) => (
                <div key={difficulty} className="card bg-base-200 shadow-md">
                  <div className="card-body py-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className={`badge badge-lg ${getDifficultyBadge(difficulty)}`}>
                          {difficulty.toUpperCase()}
                        </div>
                        <span className="text-lg font-semibold">
                          {Math.round((stats.correct / stats.total) * 100)}% accuracy
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{stats.correct}/{stats.total} correct</div>
                        <div className="text-sm opacity-70">{stats.points} points</div>
                      </div>
                    </div>
                    <progress
                      className="progress progress-primary w-full"
                      value={stats.correct}
                      max={stats.total}
                    ></progress>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {Object.keys(categoryStats).length > 1 && (
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              📚 Top Categories
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(categoryStats)
                .sort(([,a], [,b]) => (b.correct/b.total) - (a.correct/a.total))
                .slice(0, 4)
                .map(([category, stats]) => (
                <div key={category} className="card bg-base-200 shadow-md">
                  <div className="card-body py-4">
                    <div className="flex justify-between items-center">
                      <div className="font-semibold text-sm truncate">{category}</div>
                      <div className="badge badge-outline">
                        {Math.round((stats.correct / stats.total) * 100)}%
                      </div>
                    </div>
                    <div className="text-sm opacity-70">{stats.correct}/{stats.total} correct</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-center">
            <button
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              Play Again
            </button>
          </div>
      </div>
    </div>
  )
}