import { useState } from 'react'
import { triviaApi } from './api/triviaApi'
import GameSetup from './components/GameSetup'
import TriviaGame from './components/TriviaGame'
import GameComplete from './components/GameComplete'
import type { GameState, GameSettings } from './types/trivia'

type AppState = 'setup' | 'playing' | 'complete';

function App() {
  const [appState, setAppState] = useState<AppState>('setup')
  const [gameState, setGameState] = useState<GameState | null>(null)

  const handleGameStart = async (settings: GameSettings) => {
    try {
      // Get session token for better rate limiting
      const sessionToken = await triviaApi.getSessionToken();

      const initialGameState: GameState = {
        currentQuestionIndex: 0,
        score: 0,
        correctAnswers: 0,
        totalQuestions: settings.amount,
        questions: [],
        gameComplete: false,
        difficulty: settings.difficulty || 'easy',
        settings,
        answers: [],
        sessionToken
      }
      setGameState(initialGameState)
      setAppState('playing')
    } catch (error) {
      console.error('Failed to start game:', error);
      // Start game without token if token fetch fails
      const initialGameState: GameState = {
        currentQuestionIndex: 0,
        score: 0,
        correctAnswers: 0,
        totalQuestions: settings.amount,
        questions: [],
        gameComplete: false,
        difficulty: settings.difficulty || 'easy',
        settings,
        answers: []
      }
      setGameState(initialGameState)
      setAppState('playing')
    }
  }

  const handleGameComplete = () => {
    setAppState('complete')
  }

  const handleRestart = () => {
    setGameState(null)
    setAppState('setup')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-slate-100 mb-2 drop-shadow-lg">
            🧠 <span className="bg-gradient-to-r from-slate-200 to-blue-300 bg-clip-text text-transparent">Trivia Challenge</span>
          </h1>
          <p className="text-xl text-slate-300">Test your knowledge across multiple categories!</p>
        </div>

        <div className="flex justify-center">
          {appState === 'setup' && (
            <GameSetup onGameStart={handleGameStart} />
          )}

          {appState === 'playing' && gameState && (
            <TriviaGame
              gameState={gameState}
              setGameState={setGameState}
              onGameComplete={handleGameComplete}
            />
          )}

          {appState === 'complete' && gameState && (
            <GameComplete
              gameState={gameState}
              onRestart={handleRestart}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
