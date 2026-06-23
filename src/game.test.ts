import { describe, expect, it } from 'vitest';
import {
  answerQuestion,
  createGameState,
  getVictoryLeadThreshold,
  isWhiteHeat,
} from './game/engine';
import type { GameState, WordQuestion } from './game/types';

const questions: WordQuestion[] = [
  { id: 'q1', difficulty: 'easy', word: 'apple', meaning: '苹果', options: ['苹果', '香蕉', '学校', '河流'] },
  { id: 'q2', difficulty: 'easy', word: 'river', meaning: '河流', options: ['河流', '窗户', '老师', '月亮'] },
  { id: 'q3', difficulty: 'easy', word: 'window', meaning: '窗户', options: ['窗户', '苹果', '花朵', '道路'] },
  { id: 'q4', difficulty: 'easy', word: 'teacher', meaning: '老师', options: ['老师', '河流', '铅笔', '城市'] },
  { id: 'q5', difficulty: 'easy', word: 'school', meaning: '学校', options: ['学校', '苹果', '河流', '老师'] },
  { id: 'q6', difficulty: 'easy', word: 'book', meaning: '书', options: ['书', '窗户', '老师', '河流'] },
];

describe('game rules', () => {
  it('uses 0/20/40/60 second lead thresholds', () => {
    expect(getVictoryLeadThreshold(0)).toBe(5);
    expect(getVictoryLeadThreshold(19_999)).toBe(5);
    expect(getVictoryLeadThreshold(20_000)).toBe(4);
    expect(getVictoryLeadThreshold(40_000)).toBe(3);
    expect(getVictoryLeadThreshold(60_000)).toBe(2);
  });

  it('advances only the answering team question stream and scores correct answers', () => {
    const state = createGameState({ questions, seed: 1, startedAt: 0 });
    const redBefore = state.streams.red.currentQuestion.id;
    const blueBefore = state.streams.blue.currentQuestion.id;

    const next = answerQuestion(state, {
      teamId: 'red',
      selectedMeaning: state.streams.red.currentQuestion.meaning,
      now: 1_000,
    });

    expect(next.streams.red.currentQuestion.id).not.toBe(redBefore);
    expect(next.streams.blue.currentQuestion.id).toBe(blueBefore);
    expect(next.lastAnswer?.correct).toBe(true);
    expect(next.score.red).toBe(1);
    expect(next.score.blue).toBe(0);
    expect(next.ropePosition).toBeLessThan(state.ropePosition);
  });

  it('wrong answers do not score and push rope against the answering team', () => {
    const state = createGameState({ questions, seed: 2, startedAt: 0 });
    const next = answerQuestion(state, {
      teamId: 'blue',
      selectedMeaning: '错误答案',
      now: 1_000,
    });

    expect(next.lastAnswer).toMatchObject({ teamId: 'blue', correct: false });
    expect(next.score.blue).toBe(0);
    expect(next.ropePosition).toBeLessThan(state.ropePosition);
  });

  it('moves the rope to the right when the right team answers correctly', () => {
    const state = createGameState({ questions, seed: 5, startedAt: 0 });
    const next = answerQuestion(state, {
      teamId: 'blue',
      selectedMeaning: state.streams.blue.currentQuestion.meaning,
      now: 1_000,
    });

    expect(next.score.blue).toBe(1);
    expect(next.ropePosition).toBeGreaterThan(state.ropePosition);
  });

  it('blocks only wrong-answer retries during the one second team cooldown', () => {
    const state = createGameState({ questions, seed: 3, startedAt: 0 });
    const first = answerQuestion(state, {
      teamId: 'red',
      selectedMeaning: '错误答案',
      now: 1_000,
    });
    const second = answerQuestion(first, {
      teamId: 'red',
      selectedMeaning: first.streams.red.currentQuestion.meaning,
      now: 1_999,
    });

    expect(second).toBe(first);
  });

  it('does not add cooldown after correct answers', () => {
    const state = createGameState({ questions, seed: 6, startedAt: 0 });
    const first = answerQuestion(state, {
      teamId: 'red',
      selectedMeaning: state.streams.red.currentQuestion.meaning,
      now: 1_000,
    });
    const second = answerQuestion(first, {
      teamId: 'red',
      selectedMeaning: first.streams.red.currentQuestion.meaning,
      now: 1_001,
    });

    expect(first.cooldownUntil.red).toBe(0);
    expect(second).not.toBe(first);
    expect(second.score.red).toBe(2);
  });

  it('detects winners through score lead thresholds', () => {
    const state = createGameState({ questions, seed: 4, startedAt: 0 });
    const lateLead: GameState = {
      ...state,
      score: { red: 1, blue: 2 },
    };
    const resolved = answerQuestion(lateLead, {
      teamId: 'blue',
      selectedMeaning: lateLead.streams.blue.currentQuestion.meaning,
      now: 60_000,
    });

    expect(isWhiteHeat(state, 60_000)).toBe(true);
    expect(resolved.winner).toBe('blue');
    expect(resolved.status).toBe('finished');
  });
});
