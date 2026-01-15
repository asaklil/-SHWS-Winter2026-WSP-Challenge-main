interface GameProgressProps {
  currentQuestion: number;
  totalQuestions: number;
  score: number;
  correctAnswers: number;
}

export default function GameProgress({
  currentQuestion,
  totalQuestions,
  score,
  correctAnswers
}: GameProgressProps) {
  const progress = (currentQuestion - 1) / totalQuestions * 100
  const accuracy = currentQuestion > 1 ? Math.round((correctAnswers / (currentQuestion - 1)) * 100) : 0

  return (
    <div className="card bg-base-100 shadow-lg mb-6 w-full max-w-4xl">
      <div className="card-body">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="stat">
            <div className="stat-title">Question</div>
            <div className="stat-value text-primary">{currentQuestion} / {totalQuestions}</div>
          </div>
          <div className="stat">
            <div className="stat-title">Score</div>
            <div className="stat-value text-secondary">{score} pts</div>
          </div>
          <div className="stat">
            <div className="stat-title">Correct</div>
            <div className="stat-value text-accent">{correctAnswers}</div>
          </div>
          <div className="stat">
            <div className="stat-title">Accuracy</div>
            <div className="stat-value text-info">{accuracy}%</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <progress
            className="progress progress-primary flex-1"
            value={progress}
            max="100"
          ></progress>
          <span className="text-sm font-semibold">{Math.round(progress)}% Complete</span>
        </div>
      </div>
    </div>
  )
}