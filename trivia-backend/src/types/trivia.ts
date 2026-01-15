export type TriviaQuestion = {
  type: 'multiple' | 'boolean';
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

export type TriviaAPIResponse = {
  response_code: number;
  results: TriviaQuestion[];
};

export type GameSettings = {
  amount: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  type?: 'multiple' | 'boolean';
};

export type GameState = {
  currentQuestionIndex: number;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  questions: TriviaQuestion[];
  gameComplete: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
};

export type AnswerSubmission = {
  questionIndex: number;
  selectedAnswer: string;
  timeTaken?: number;
};

export type ScoreCalculation = {
  points: number;
  isCorrect: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
};