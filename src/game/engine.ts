import type {
  AnswerQuestionInput,
  CreateGameOptions,
  GameState,
  QuestionStream,
  TeamId,
  WordQuestion,
} from './types';

const ROPE_STEP = 10;
const WRONG_ROPE_STEP = 4;
const COOLDOWN_MS = 1_000;
const MAX_ROPE_POSITION = 50;

export function getVictoryLeadThreshold(elapsedMs: number): number {
  if (elapsedMs >= 60_000) return 2;
  if (elapsedMs >= 40_000) return 3;
  if (elapsedMs >= 20_000) return 4;
  return 5;
}

export const getVictoryThreshold = getVictoryLeadThreshold;

export function isWhiteHeat(_state: Pick<GameState, 'score'>, elapsedMs: number): boolean {
  return elapsedMs >= 60_000;
}

export function createGameState(options: CreateGameOptions): GameState {
  if (options.questions.length < 2) {
    throw new Error('At least two questions are required to create independent streams.');
  }

  const seed = options.seed ?? Date.now();
  const redQuestions = shuffleQuestions(options.questions, seed + 11);
  const blueQuestions = shuffleQuestions(options.questions, seed + 29);

  return {
    status: 'playing',
    difficulty: options.difficulty ?? options.questions[0]?.difficulty ?? 'easy',
    startedAt: options.startedAt ?? Date.now(),
    ropePosition: 0,
    score: {
      red: 0,
      blue: 0,
    },
    winner: null,
    streams: {
      red: createQuestionStream(redQuestions),
      blue: createQuestionStream(blueQuestions),
    },
    cooldownUntil: {
      red: 0,
      blue: 0,
    },
    lastAnswer: null,
  };
}

export function answerQuestion(state: GameState, input: AnswerQuestionInput): GameState {
  if (state.status === 'finished') return state;
  if (input.now < state.cooldownUntil[input.teamId]) return state;

  const stream = state.streams[input.teamId];
  const correct = input.selectedMeaning === stream.currentQuestion.meaning;
  const score = correct
    ? { ...state.score, [input.teamId]: state.score[input.teamId] + 1 }
    : state.score;
  const ropePosition = clamp(
    state.ropePosition + movementForAnswer(input.teamId, correct),
    -MAX_ROPE_POSITION,
    MAX_ROPE_POSITION,
  );
  const nextStreams = {
    ...state.streams,
    [input.teamId]: advanceStream(stream),
  };
  const elapsed = input.now - state.startedAt;
  const winner = getWinner(score, elapsed);

  return {
    ...state,
    status: winner ? 'finished' : 'playing',
    ropePosition,
    score,
    winner,
    streams: nextStreams,
    cooldownUntil: {
      ...state.cooldownUntil,
      [input.teamId]: correct ? 0 : input.now + COOLDOWN_MS,
    },
    lastAnswer: {
      teamId: input.teamId,
      questionId: stream.currentQuestion.id,
      selectedMeaning: input.selectedMeaning,
      correct,
      answeredAt: input.now,
    },
  };
}

export function shuffleQuestions(questions: WordQuestion[], seed = Date.now()): WordQuestion[] {
  const shuffled = shuffle(questions, seed);
  return shuffled.map((question, index) => ({
    ...question,
    options: shuffle(normalizeOptions(question), seed + index + 1),
  }));
}

export function getWinner(score: Record<TeamId, number>, elapsedMs: number): TeamId | null {
  const threshold = getVictoryLeadThreshold(elapsedMs);
  const lead = scoreLead(score);

  if (lead >= threshold) return 'red';
  if (lead <= -threshold) return 'blue';
  return null;
}

export function scoreLead(score: Record<TeamId, number>): number {
  return score.red - score.blue;
}

function createQuestionStream(questions: WordQuestion[]): QuestionStream {
  return {
    questions,
    currentIndex: 0,
    currentQuestion: questions[0],
  };
}

function advanceStream(stream: QuestionStream): QuestionStream {
  const currentIndex = (stream.currentIndex + 1) % stream.questions.length;

  return {
    ...stream,
    currentIndex,
    currentQuestion: stream.questions[currentIndex],
  };
}

function movementForAnswer(teamId: TeamId, correct: boolean): number {
  const direction = teamId === 'red' ? -1 : 1;
  return direction * (correct ? ROPE_STEP : -WRONG_ROPE_STEP);
}

function normalizeOptions(question: WordQuestion): string[] {
  const unique = new Set(question.options.filter(Boolean));
  unique.add(question.meaning);
  return Array.from(unique).slice(0, 4);
}

function shuffle<T>(items: T[], seed: number): T[] {
  const result = [...items];
  const random = createRandom(seed);

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function createRandom(seed: number): () => number {
  let value = seed >>> 0;

  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
