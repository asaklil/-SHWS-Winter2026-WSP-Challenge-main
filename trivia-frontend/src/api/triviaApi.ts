import type { TriviaQuestion, GameSettings, Category, ScoreCalculation } from '../types/trivia';

const API_BASE_URL = 'http://localhost:3000/api';

export const triviaApi = {
  async getSessionToken(): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/token`);
    if (!response.ok) {
      throw new Error(`Failed to get session token: ${response.statusText}`);
    }
    const data = await response.json();
    return data.token;
  },

  async getQuestions(settings: GameSettings, token?: string): Promise<{ questions: TriviaQuestion[]; total: number }> {
    const params = new URLSearchParams({
      amount: settings.amount.toString(),
    });

    if (settings.difficulty) {
      params.append('difficulty', settings.difficulty);
    }
    if (settings.category) {
      params.append('category', settings.category);
    }
    if (settings.type) {
      params.append('type', settings.type);
    }
    if (token) {
      params.append('token', token);
    }

    const response = await fetch(`${API_BASE_URL}/questions?${params}`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMessage = errorData?.error || `Failed to fetch questions: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async getCategories(): Promise<{ categories: Category[] }> {
    const response = await fetch(`${API_BASE_URL}/categories`);

    if (!response.ok) {
      throw new Error(`Failed to fetch categories: ${response.statusText}`);
    }

    return response.json();
  },

  async calculateScore(
    difficulty: 'easy' | 'medium' | 'hard',
    isCorrect: boolean,
    timeTaken?: number
  ): Promise<ScoreCalculation> {
    const response = await fetch(`${API_BASE_URL}/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        difficulty,
        isCorrect,
        timeTaken,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to calculate score: ${response.statusText}`);
    }

    return response.json();
  },
};