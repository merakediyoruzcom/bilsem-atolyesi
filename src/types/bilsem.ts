export type CategoryId =
  | 'pattern'
  | 'spatial'
  | 'numerical'
  | 'verbal'
  | 'attention';

export type Difficulty = 'kolay' | 'orta' | 'zor';

export type GradeLevel = 1 | 2 | 3 | 'karma';

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'arrow'
  | 'crescent'
  | 'halfCircle'
  | 'plus'
  | 'cross'
  | 'semicircle'
  | 'heart'
  | 'lineH'
  | 'lineV'
  | 'lineDiag1'
  | 'lineDiag2'
  | 'linePlus'
  | 'lineX'
  | 'lineT1'
  | 'lineT2';

export type IconKind =
  | 'apple'
  | 'strawberry'
  | 'pear'
  | 'orange'
  | 'flower'
  | 'mushroom'
  | 'plane'
  | 'helicopter'
  | 'balloon'
  | 'rocket'
  | 'ship'
  | 'car'
  | 'cow'
  | 'horse'
  | 'dog'
  | 'cat'
  | 'fish'
  | 'bird'
  | 'hammer'
  | 'saw'
  | 'pliers'
  | 'pot'
  | 'fork'
  | 'spoon';

export interface ShapeSpec {
  kind: ShapeKind;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  rotation?: number; // degrees
  fill?: 'solid' | 'outline' | 'striped';
  dotCorner?: 0 | 1 | 2 | 3; // 0:TL, 1:TR, 2:BR, 3:BL inside a square frame
  count?: number; // 1..4 repeated small shapes
  inner?: ShapeSpec;
  outerFrame?: boolean;
}

export interface DiceSpec {
  dots: number; // 1..6
  color?: string;
}

export type CellItem =
  | { type: 'shape'; shape: ShapeSpec }
  | { type: 'dice'; dice: DiceSpec }
  | { type: 'number'; value: number | string; color?: string }
  | { type: 'icon'; icon: IconKind }
  | { type: 'question' }
  | { type: 'empty' };

export type VisualSpec =
  | { type: 'none' }
  | { type: 'text'; text: string; subtext?: string; size?: 'sm' | 'md' | 'lg'; color?: string }
  | { type: 'shape'; shape: ShapeSpec }
  | { type: 'dice'; dice: DiceSpec }
  | { type: 'sequence'; items: CellItem[]; compact?: boolean }
  | { type: 'matrix'; rows: number; cols: number; cells: CellItem[]; highlightQuestion?: boolean }
  | {
      type: 'starCrossSequence';
      steps: { center: string; corners: [string, string, string, string] }[]; // TL, TR, BR, BL
      showQuestion: boolean;
    }
  | {
      type: 'starCross';
      center: string;
      corners: [string, string, string, string];
    }
  | {
      type: 'analogy';
      a: VisualSpec;
      b: VisualSpec;
      c: VisualSpec;
      d?: VisualSpec; // undefined -> '?'
    }
  | {
      type: 'stripedGrid';
      size: 2 | 3;
      cells: { color: string; stripes?: 'h' | 'v' | 'none' }[];
    }
  | {
      type: 'pixelGrid';
      size: 3 | 4;
      cells: (string | null)[];
      mirrorAxis?: 'right' | 'bottom';
    }
  | {
      type: 'cubeNet';
      cells: { r: number; c: number; color?: string; label?: string }[];
    }
  | {
      type: 'isoCube';
      top: string;
      front: string;
      right: string;
      labels?: { top?: string; front?: string; right?: string };
    }
  | {
      type: 'isoCubeSequence';
      cubes: { top: string; front: string; right: string }[];
      questionIndex: number; // index where ? appears
    }
  | {
      type: 'paperFold';
      folds: 1 | 2;
      cutHalfCircleOnFold?: boolean;
      cutSquareInner?: boolean;
      cutCircleInner?: boolean;
    }
  | {
      type: 'paperResult';
      holes: { shape: 'circle' | 'square' | 'halfCircle'; x: number; y: number }[];
    }
  | {
      type: 'overlapLayers';
      shapes: { kind: 'square' | 'circle' | 'triangle'; color: string; x: number; y: number; size: number }[];
    }
  | {
      type: 'layerOrderList';
      items: { kind: 'square' | 'circle' | 'triangle'; color: string }[];
    }
  | {
      type: 'numberHexSequence';
      values: (number | string)[];
      formula?: string;
    }
  | {
      type: 'fruitEquations';
      lines: {
        left: { icon: IconKind; op?: '+' | '-' }[];
        right: string | number;
      }[];
      ask: { icon: IconKind; op?: '+' | '-' }[];
    }
  | {
      type: 'balanceScale';
      scales: {
        left: IconKind[];
        right: IconKind[] | 'question';
      }[];
      askIcon: IconKind;
    }
  | {
      type: 'sudokuGrid';
      size: 3;
      cells: (string | number | null)[];
      mode: 'color' | 'number';
    }
  | {
      type: 'sudokuPiece';
      shape: 'L' | 'plus' | 'T';
      values: (string | number)[];
      mode: 'color' | 'number';
    }
  | {
      type: 'clock';
      hour: number;
      minute: number;
      label?: string;
    }
  | {
      type: 'isoBlocks';
      // coordinates [x, y, z] where z is height (0 = ground)
      blocks: [number, number, number][];
      color?: string;
    }
  | {
      type: 'cipherPairs';
      pairs: { left: string | ShapeSpec; right: string | ShapeSpec[] }[];
      ask: string | ShapeSpec;
    }
  | {
      type: 'shapeStrip';
      shapes: ShapeSpec[];
      highlightBg?: boolean;
    }
  | {
      type: 'stroopCard';
      words: { text: string; color: string }[];
    }
  | {
      type: 'scatterCount';
      target: ShapeSpec;
      items: { shape: ShapeSpec; x: number; y: number }[];
    }
  | {
      type: 'stripeMissing';
      stripes: [string, string];
      offset: number;
      isOption?: boolean;
      angle?: 45 | -45;
    }
  | {
      type: 'gears';
      colors: string[];
      arrows: ('cw' | 'ccw' | 'question')[];
    }
  | {
      type: 'columnsView';
      columns: { height: number; color: string }[];
    }
  | {
      type: 'wordReflection';
      word: string;
      axis: 'water' | 'mirror';
      transform?: 'none' | 'flipY' | 'flipX' | 'rotate180' | 'partialFlip';
      showWater?: boolean;
    }
  | {
      type: 'concentricCircles';
      colors: [string, string, string] | null; // outer, mid, inner (null = dashed clues)
      clues?: string[];
    }
  | {
      type: 'iconGroup';
      icons: { icon: IconKind; badge: number }[];
    }
  | {
      type: 'iconSingle';
      icon: IconKind;
      label?: string;
    };

export interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D';
  visual: VisualSpec;
  text?: string;
}

export interface Question {
  id: string;
  category: CategoryId;
  subType: string;
  difficulty: Difficulty;
  gradeMin: 1 | 2 | 3;
  prompt: string;
  visual: VisualSpec;
  options: [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
  parentTip: string;
}

export interface CategoryMeta {
  id: CategoryId;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
  bgSoft: string;
  borderColor: string;
  emoji: string;
}

export interface ExamHistoryEntry {
  id: string;
  date: string;
  mode: 'deneme' | 'kategori' | 'gunluk';
  title: string;
  difficulty: Difficulty;
  grade: GradeLevel;
  total: number;
  correct: number;
  score: number; // 0..100
  durationSec: number;
  byCategory: Record<CategoryId, { correct: number; total: number }>;
}
