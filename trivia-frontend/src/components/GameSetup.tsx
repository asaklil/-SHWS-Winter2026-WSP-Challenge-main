import { useState, useEffect } from 'react'
import type { GameSettings, Category } from '../types/trivia'
import { triviaApi } from '../api/triviaApi'

interface GameSetupProps {
  onGameStart: (settings: GameSettings) => void;
}

export default function GameSetup({ onGameStart }: GameSetupProps) {
  const [settings, setSettings] = useState<GameSettings>({
    amount: 10,
    difficulty: 'easy',
    type: undefined,
  })
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { categories } = await triviaApi.getCategories()
        setCategories(categories)
      } catch (err) {
        console.error('Failed to load categories:', err)
      }
    }
    fetchCategories()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await onGameStart(settings)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start game')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-96 bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50">
      <div className="p-8">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-100">
          ⚙️ Game Setup
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">
              📊 Number of Questions
            </label>
            <select
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              value={settings.amount}
              onChange={(e) => setSettings({...settings, amount: parseInt(e.target.value)})}
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">
              🎯 Difficulty Level
            </label>
            <select
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              value={settings.difficulty || ''}
              onChange={(e) => setSettings({...settings, difficulty: e.target.value as 'easy' | 'medium' | 'hard' | undefined})}
            >
              <option value="">Any Difficulty</option>
              <option value="easy">🟢 Easy</option>
              <option value="medium">🟡 Medium</option>
              <option value="hard">🔴 Hard</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">
              ❓ Question Type
            </label>
            <select
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              value={settings.type || ''}
              onChange={(e) => setSettings({...settings, type: e.target.value as 'multiple' | 'boolean' | undefined})}
            >
              <option value="">Any Type</option>
              <option value="multiple">📝 Multiple Choice</option>
              <option value="boolean">✅ True/False</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">
              📚 Category
            </label>
            <select
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              value={settings.category || ''}
              onChange={(e) => setSettings({...settings, category: e.target.value || undefined})}
            >
              <option value="">Any Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id.toString()}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className="pt-6">
            <button
              type="submit"
              className={`w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${loading ? 'animate-pulse' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Starting Game...</span>
                </div>
              ) : (
                '🚀 Start Game'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}