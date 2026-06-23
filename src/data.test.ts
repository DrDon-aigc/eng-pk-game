import { describe, expect, it } from 'vitest';
import {
  applyCustomWordQuestions,
  BUILT_IN_BANKS,
  CSV_TEMPLATE,
  parseWordQuestionCsv,
  validateWordQuestions,
} from './data/wordBanks';

describe('word banks and CSV', () => {
  it('ships three non-empty 100 question banks', () => {
      expect(Object.keys(BUILT_IN_BANKS).sort()).toEqual(['easy', 'hard', 'medium']);

    for (const [difficulty, bank] of Object.entries(BUILT_IN_BANKS)) {
      expect(bank).toHaveLength(100);
      expect(new Set(bank.map((question) => question.id)).size).toBe(100);
      expect(bank.every((question) => question.difficulty === difficulty)).toBe(true);
      expect(bank.every((question) => question.word && question.meaning && question.options.length === 4)).toBe(true);
    }
  });

  it('parses the CSV template into valid questions', () => {
    const questions = parseWordQuestionCsv(`\uFEFF${CSV_TEMPLATE}`);

    expect(questions).toHaveLength(300);
    expect(questions[0]).toMatchObject({
      difficulty: 'easy',
      word: 'apple',
      meaning: '苹果',
    });
    expect(questions[100].difficulty).toBe('medium');
    expect(questions[200].difficulty).toBe('hard');
    expect(validateWordQuestions(questions).valid).toBe(true);
  });

  it('applies uploaded CSV questions to the matching difficulty only', () => {
    const csv = [
      'word,correct,optionA,optionB,optionC,optionD,difficulty',
      'customone,自定义一,自定义一,苹果,香蕉,学校,medium',
      'customtwo,自定义二,自定义二,河流,窗户,老师,medium',
    ].join('\n');
    const questions = parseWordQuestionCsv(csv);
    const result = validateWordQuestions(questions);
    const merged = applyCustomWordQuestions(BUILT_IN_BANKS, questions);

    expect(result.valid).toBe(true);
    expect(merged.updatedLevels).toEqual(['medium']);
    expect(merged.banks.medium).toHaveLength(2);
    expect(merged.banks.medium[0].word).toBe('customone');
    expect(merged.banks.easy).toBe(BUILT_IN_BANKS.easy);
    expect(merged.banks.hard).toBe(BUILT_IN_BANKS.hard);
  });

  it('rejects invalid CSV rows with actionable errors', () => {
    const csv = [
      'word,correct,optionA,optionB,optionC,optionD,difficulty',
      ',苹果,苹果,香蕉,学校,河流,extreme',
      'river,河流,河流,河流,学校,道路,easy',
    ].join('\n');

    const result = validateWordQuestions(parseWordQuestionCsv(csv));

    expect(result.valid).toBe(false);
    expect(result.errors.join('\n')).toContain('difficulty');
    expect(result.errors.join('\n')).toContain('word');
    expect(result.errors.join('\n')).toContain('duplicate option');
  });
});
