export type Difficulty = 'easy' | 'medium' | 'hard';

export type TeamId = 'red' | 'blue';

export type GameStatus = 'ready' | 'playing' | 'finished';

export interface WordQuestion {
  id: string;
  difficulty: Difficulty;
  word: string;
  meaning: string;
  options: string[];
}

export interface QuestionStream {
  questions: WordQuestion[];
  currentIndex: number;
  currentQuestion: WordQuestion;
}

export interface LastAnswer {
  teamId: TeamId;
  questionId: string;
  selectedMeaning: string;
  correct: boolean;
  answeredAt: number;
}

export interface GameState {
  status: GameStatus;
  difficulty: Difficulty;
  startedAt: number;
  ropePosition: number;
  score: Record<TeamId, number>;
  winner: TeamId | null;
  streams: Record<TeamId, QuestionStream>;
  cooldownUntil: Record<TeamId, number>;
  lastAnswer: LastAnswer | null;
}

export interface CreateGameOptions {
  questions: WordQuestion[];
  difficulty?: Difficulty;
  seed?: number;
  startedAt?: number;
}

export interface AnswerQuestionInput {
  teamId: TeamId;
  selectedMeaning: string;
  now: number;
}
