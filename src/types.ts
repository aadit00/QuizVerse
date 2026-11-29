export interface Question {
  text: string;
  correct: string;
  options: string[];
}

export interface ApiQuestion {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

export interface QuizResult {
  name: string;
  score: number;
  total: number;
  difficulty: string;
}