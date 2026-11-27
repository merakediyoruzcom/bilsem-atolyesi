import type { CategoryId, Difficulty, GradeLevel, Question } from '../types/bilsem';
import { pick, shuffle } from './rng';
import {
  genRotationSequence,
  genShapeSequence,
  genStarCrossRotation,
  genVisualAnalogy,
  genVisualMatrix,
} from './generators/pattern';
import {
  genCubeNet,
  genGridRotation,
  genIsoCubeRotation,
  genPaperOrLayers,
  genReflection,
} from './generators/spatial';
import {
  genBalanceScale,
  genClockBlocksOrWordMath,
  genFruitEquations,
  genNumberSequence,
  genSudokuOrTable,
} from './generators/numerical';
import {
  genCipher,
  genLogicOrdering,
  genOddOneOut,
  genVerbalAnalogy,
} from './generators/verbal';
import {
  genCountOrStrip,
  genGearsOrColumns,
  genStripeMissing,
  genStroop,
} from './generators/attention';

type GeneratorFn = (difficulty: Difficulty) => Question;

export const GENERATORS_BY_CATEGORY: Record<CategoryId, GeneratorFn[]> = {
  pattern: [
    genShapeSequence,
    genRotationSequence,
    genVisualMatrix,
    genStarCrossRotation,
    genVisualAnalogy,
  ],
  spatial: [
    genGridRotation,
    genReflection,
    genCubeNet,
    genIsoCubeRotation,
    genPaperOrLayers,
  ],
  numerical: [
    genNumberSequence,
    genFruitEquations,
    genBalanceScale,
    genSudokuOrTable,
    genClockBlocksOrWordMath,
  ],
  verbal: [
    genCipher,
    genVerbalAnalogy,
    genOddOneOut,
    genLogicOrdering,
  ],
  attention: [
    genStroop,
    genCountOrStrip,
    genStripeMissing,
    genGearsOrColumns,
  ],
};

export function gradeToDifficulty(grade: GradeLevel, fallback: Difficulty): Difficulty {
  if (grade === 1) return 'kolay';
  if (grade === 2) return 'orta';
  if (grade === 3) return 'zor';
  return fallback;
}

export function generateSingleQuestion(category: CategoryId, difficulty: Difficulty): Question {
  const fns = GENERATORS_BY_CATEGORY[category];
  return pick(fns)(difficulty);
}

/** Generate a varied set of questions within one category, cycling through all sub-generators */
export function generateCategoryQuiz(
  category: CategoryId,
  difficulty: Difficulty,
  count: number
): Question[] {
  const fns = shuffle(GENERATORS_BY_CATEGORY[category]);
  const out: Question[] = [];
  for (let i = 0; i < count; i++) {
    const fn = fns[i % fns.length];
    out.push(fn(difficulty));
  }
  return out;
}

/** Generate a balanced BİLSEM mock exam (20 questions: 4 from each of the 5 categories, varied sub-types) */
export function generateMockExam(difficulty: Difficulty, grade: GradeLevel, count = 20): Question[] {
  const categories: CategoryId[] = ['pattern', 'spatial', 'numerical', 'verbal', 'attention'];
  const perCat = Math.ceil(count / categories.length);
  const diffPool: Difficulty[] =
    grade === 'karma'
      ? ['kolay', 'orta', 'zor']
      : difficulty === 'kolay'
      ? ['kolay', 'kolay', 'orta']
      : difficulty === 'orta'
      ? ['kolay', 'orta', 'orta', 'zor']
      : ['orta', 'zor', 'zor'];

  const questions: Question[] = [];
  for (const cat of categories) {
    const fns = shuffle(GENERATORS_BY_CATEGORY[cat]);
    for (let i = 0; i < perCat; i++) {
      const fn = fns[i % fns.length];
      const qDiff = pick(diffPool);
      questions.push(fn(qDiff));
    }
  }
  return shuffle(questions).slice(0, count);
}
