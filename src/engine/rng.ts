import type { QuestionOption, VisualSpec } from '../types/bilsem';

export const PALETTE = {
  red: '#E63946',
  blue: '#1D6FE2',
  green: '#2EA043',
  yellow: '#FACC15',
  orange: '#F97316',
  purple: '#9333EA',
  pink: '#EC4899',
  navy: '#1E3A5F',
  brown: '#9A5B25',
  teal: '#0D9488',
  dark: '#2B303A',
} as const;

export const COLOR_NAMES: Record<string, string> = {
  [PALETTE.red]: 'kırmızı',
  [PALETTE.blue]: 'mavi',
  [PALETTE.green]: 'yeşil',
  [PALETTE.yellow]: 'sarı',
  [PALETTE.orange]: 'turuncu',
  [PALETTE.purple]: 'mor',
  [PALETTE.pink]: 'pembe',
  [PALETTE.navy]: 'lacivert',
  [PALETTE.brown]: 'kahverengi',
  [PALETTE.dark]: 'siyah',
};

let uidCounter = 1;

export function makeId(prefix = 'q'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickMany<T>(arr: readonly T[], count: number): T[] {
  return shuffle(arr).slice(0, count);
}

export function buildShuffledOptions(
  correct: VisualSpec,
  distractors: VisualSpec[]
): {
  options: [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
  correctIndex: 0 | 1 | 2 | 3;
} {
  // Ensure 3 unique distractors distinct from correct
  const seen = new Set<string>([JSON.stringify(correct)]);
  const uniqueDistractors: VisualSpec[] = [];
  for (const d of distractors) {
    const key = JSON.stringify(d);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }

  const tagged = shuffle([
    { visual: correct, isCorrect: true },
    ...uniqueDistractors.map((v) => ({ visual: v, isCorrect: false })),
  ]);

  const letters: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const options = tagged.map((item, idx) => ({
    id: letters[idx],
    visual: item.visual,
  })) as [QuestionOption, QuestionOption, QuestionOption, QuestionOption];

  const correctIndex = tagged.findIndex((t) => t.isCorrect) as 0 | 1 | 2 | 3;
  return { options, correctIndex };
}
