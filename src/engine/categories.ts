import type { CategoryId, CategoryMeta, Difficulty } from '../types/bilsem';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'pattern',
    title: 'Örüntü ve Matris',
    shortTitle: 'Örüntü & Matris',
    description: 'Şekil dizileri, 3×3 matrisler, dönen köşeler ve görsel analojiler',
    accent: '#F97316',
    bgSoft: '#FFF7ED',
    borderColor: '#FDBA74',
    emoji: '🧩',
  },
  {
    id: 'spatial',
    title: 'Döndürme, Ayna ve Küp',
    shortTitle: 'Ayna & Küp',
    description: 'Ayna ve su yansıması, döndürme, küp açınımı, katlama ve katmanlar',
    accent: '#1D6FE2',
    bgSoft: '#EFF6FF',
    borderColor: '#93C5FD',
    emoji: '🧊',
  },
  {
    id: 'numerical',
    title: 'Sayısal Akıl Yürütme',
    shortTitle: 'Sayısal Akıl',
    description: 'Sayı örüntüleri, meyve denklemleri, terazi, sudoku, saat ve küp sayma',
    accent: '#10B981',
    bgSoft: '#ECFDF5',
    borderColor: '#6EE7B7',
    emoji: '⚖️',
  },
  {
    id: 'verbal',
    title: 'Sözel Akıl ve Şifreleme',
    shortTitle: 'Sözel & Şifre',
    description: 'Harf-rakam şifreleri, kavram ilişkisi, sınıflandırma ve mantık sıralaması',
    accent: '#9333EA',
    bgSoft: '#FAF5FF',
    borderColor: '#D8B4FE',
    emoji: '🔐',
  },
  {
    id: 'attention',
    title: 'Dikkat, Algı ve Mekanik',
    shortTitle: 'Dikkat & Algı',
    description: 'Stroop renk testi, şekil sayma, eksik parça, dişli çarklar ve perspektif',
    accent: '#E11D48',
    bgSoft: '#FFF1F2',
    borderColor: '#FDA4AF',
    emoji: '🔍',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; mascot: string; gradeHint: string; color: string; bg: string }
> = {
  kolay: {
    label: 'Kolay',
    mascot: '🐣',
    gradeHint: '1. Sınıf Seviyesi',
    color: '#D97706',
    bg: '#FEF3C7',
  },
  orta: {
    label: 'Orta',
    mascot: '🦉',
    gradeHint: '2. Sınıf Seviyesi',
    color: '#2563EB',
    bg: '#DBEAFE',
  },
  zor: {
    label: 'Zor',
    mascot: '🦊',
    gradeHint: '3. Sınıf Seviyesi',
    color: '#EA580C',
    bg: '#FFEDD5',
  },
};

export function evaluateScore(score: number): {
  label: string;
  color: string;
  bg: string;
  message: string;
} {
  if (score >= 85) {
    return {
      label: 'Çok İyi',
      color: '#059669',
      bg: '#D1FAE5',
      message: 'Harika bir performans! Dikkat, mantık ve hızın çok güçlü.',
    };
  }
  if (score >= 70) {
    return {
      label: 'İyi (Başarılı)',
      color: '#2563EB',
      bg: '#DBEAFE',
      message: 'Tebrikler! 70 puan barajını geçtin. Küçük tekrarlarla zirveye çıkabilirsin.',
    };
  }
  if (score >= 45) {
    return {
      label: 'Yeterli',
      color: '#D97706',
      bg: '#FEF3C7',
      message: 'Güzel bir başlangıç! Zorlandığın kategorilerde birkaç alıştırma yapalım.',
    };
  }
  return {
    label: 'Geliştirilmeli',
    color: '#DC2626',
    bg: '#FEE2E2',
    message: 'Hiç endişelenme! Her soru bir keşif. Çözümleri birlikte inceleyip tekrar deneyelim.',
  };
}
