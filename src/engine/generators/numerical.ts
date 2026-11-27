import type { CellItem, Difficulty, IconKind, Question, VisualSpec } from '../../types/bilsem';
import { buildShuffledOptions, COLOR_NAMES, makeId, PALETTE, pick, pickMany, randInt } from '../rng';

const FRUIT_ICONS: IconKind[] = ['apple', 'strawberry', 'pear', 'orange', 'flower', 'mushroom'];
const FRUIT_NAMES: Record<IconKind, string> = {
  apple: 'elma',
  strawberry: 'çilek',
  pear: 'armut',
  orange: 'portakal',
  flower: 'çiçek',
  mushroom: 'mantar',
  plane: 'uçak',
  helicopter: 'helikopter',
  balloon: 'balon',
  rocket: 'roket',
  ship: 'gemi',
  car: 'araba',
  cow: 'inek',
  horse: 'at',
  dog: 'köpek',
  cat: 'kedi',
  fish: 'balık',
  bird: 'kuş',
  hammer: 'çekiç',
  saw: 'testere',
  pliers: 'pense',
  pot: 'tencere',
  fork: 'çatal',
  spoon: 'kaşık',
};

function numericDistractors(answer: number, spread = 5): VisualSpec[] {
  const vals = new Set<number>([answer]);
  const candidates = [answer - 2, answer - 1, answer + 1, answer + 2, answer + 3, answer - 3, answer + spread, answer + 4, answer + 6];
  const out: VisualSpec[] = [];
  for (const v of candidates) {
    if (v > 0 && !vals.has(v)) {
      vals.add(v);
      out.push({ type: 'text', text: String(v), size: 'lg' });
      if (out.length === 3) break;
    }
  }
  let bump = 7;
  while (out.length < 3) {
    const v = Math.max(1, answer + bump);
    bump++;
    if (!vals.has(v)) {
      vals.add(v);
      out.push({ type: 'text', text: String(v), size: 'lg' });
    }
  }
  return out;
}

/** 1. Number Sequences & Alternating Hex Sequences (A + B = ?) */
export function genNumberSequence(difficulty: Difficulty): Question {
  if (difficulty === 'kolay') {
    const step = pick([2, 3, 4, 5]);
    const dir = pick([1, -1]);
    const start = dir === 1 ? randInt(2, 12) : 5 * step + randInt(3, 12);
    const nums = Array.from({ length: 6 }, (_, i) => start + i * dir * step);
    const missingIdx = pick([4, 5]);
    const ans = nums[missingIdx];
    const items: CellItem[] = nums.map((n, idx) =>
      idx === missingIdx ? { type: 'question' } : { type: 'number', value: n }
    );
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_seq1'),
      category: 'numerical',
      subType: 'Sayı Örüntüsü',
      difficulty,
      gradeMin: 1,
      prompt: 'Sayı örüntüsünde "?" yerine hangi sayı gelmelidir?',
      visual: { type: 'sequence', items },
      options,
      correctIndex,
      hint: `Sayılar her adımda ${step} ${dir === 1 ? 'artıyor' : 'azalıyor'}.`,
      explanation: `Örüntüdeki sayılar sürekli ${step} ${dir === 1 ? 'artarak' : 'azalarak'} ilerliyor. Bu kurala göre boş yere ${ans} gelmelidir.`,
      parentTip: 'Ritmik sayma yaparken parmaklarla aradaki farkı kontrol etmesini isteyin.',
    };
  }

  if (difficulty === 'orta') {
    const mode = pick(['growingStep', 'doubleHex'] as const);
    if (mode === 'growingStep') {
      const start = randInt(1, 6);
      const nums = [start];
      for (let step = 1; step <= 5; step++) {
        nums.push(nums[nums.length - 1] + step);
      }
      const ans = nums[5];
      const items: CellItem[] = [
        ...nums.slice(0, 5).map((n): CellItem => ({ type: 'number', value: n })),
        { type: 'question' },
      ];
      const { options, correctIndex } = buildShuffledOptions(
        { type: 'text', text: String(ans), size: 'lg' },
        numericDistractors(ans)
      );
      return {
        id: makeId('num_grow'),
        category: 'numerical',
        subType: 'Artan Farklı Örüntü',
        difficulty,
        gradeMin: 2,
        prompt: 'Sayılar arasındaki kurala göre "?" yerine hangi sayı gelmelidir?',
        visual: { type: 'sequence', items },
        options,
        correctIndex,
        hint: 'Yan yana iki sayı arasındaki farkı yaz: +1, +2, +3, +4... Sırada kaç eklemeliyiz?',
        explanation: `Sayılar sırasıyla +1, +2, +3, +4 artmış. Sıradaki adımda ${nums[4]} sayısına 5 ekleyerek ${ans} buluruz.`,
        parentTip: 'İki sayının arasına küçük yaylar çizip farkları yazma alışkanlığı kazandırın.',
      };
    }

    // Alternating double sequence in hexagons: A + B = ? (like 3. Hafta Q4 & Deneme 1 Q18!)
    const a0 = randInt(2, 6);
    const b0 = randInt(7, 11);
    const stepA = 2;
    const stepB = 2;
    const seq = [a0, b0, a0 + stepA, b0 + stepB, a0 + 2 * stepA, b0 + 2 * stepB, a0 + 3 * stepA, b0 + 3 * stepB];
    const A = seq[4];
    const B = seq[7];
    const ans = A + B;
    const display: (number | string)[] = [seq[0], seq[1], seq[2], seq[3], 'A', seq[5], seq[6], 'B'];
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      [
        { type: 'text', text: String(A), size: 'lg' },
        { type: 'text', text: String(B), size: 'lg' },
        { type: 'text', text: String(ans + 2), size: 'lg' },
        { type: 'text', text: String(ans - 2), size: 'lg' },
      ]
    );
    return {
      id: makeId('num_hex'),
      category: 'numerical',
      subType: 'Atlamalı Örüntü (A+B)',
      difficulty,
      gradeMin: 2,
      prompt: 'Altıgenlerdeki örüntüye göre A + B işleminin sonucu kaçtır?',
      visual: { type: 'numberHexSequence', values: display, formula: 'A + B = ?' },
      options,
      correctIndex,
      hint: 'Birer kutu atlayarak bak! 1., 3., 5. ve 7. kutular bir dizi; 2., 4., 6. ve 8. kutular başka bir dizi.',
      explanation: `1. dizi: ${seq[0]}, ${seq[2]}, A=${A}, ${seq[6]} (+2 artıyor). 2. dizi: ${seq[1]}, ${seq[3]}, ${seq[5]}, B=${B} (+2 artıyor). Toplamları: ${A} + ${B} = ${ans}.`,
      parentTip: 'Çocuklar bazen sadece A veya B’yi bulup şıklarda işaretleyebiliyor; sorunun “A + B” istediğini hatırlatın.',
    };
  }

  // Zor: Fibonacci-like or multiply-then-subtract
  const mode = pick(['fib', 'altOp'] as const);
  if (mode === 'fib') {
    const a = randInt(1, 4);
    const b = randInt(2, 5);
    const nums = [a, b, a + b, a + 2 * b, 2 * a + 3 * b, 3 * a + 5 * b];
    const ans = nums[5];
    const items: CellItem[] = [
      ...nums.slice(0, 5).map((n): CellItem => ({ type: 'number', value: n })),
      { type: 'question' },
    ];
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_fib'),
      category: 'numerical',
      subType: 'Toplamalı Dizi',
      difficulty,
      gradeMin: 3,
      prompt: 'Sayı dizisindeki kurala göre "?" yerine hangi sayı gelmelidir?',
      visual: { type: 'sequence', items },
      options,
      correctIndex,
      hint: 'Her yeni sayı, kendinden önceki İKİ sayının toplamına eşit!',
      explanation: `Kural: Önceki iki sayıyı topla (${nums[0]}+${nums[1]}=${nums[2]}, ${nums[1]}+${nums[2]}=${nums[3]}, ${nums[2]}+${nums[3]}=${nums[4]}). O hâlde ${nums[3]} + ${nums[4]} = ${ans}.`,
      parentTip: 'İlk iki sayıyı toplayınca üçüncüyü verdiğini fark ettirmek Fibonacci kuralını unutulmaz kılar.',
    };
  }

  // Multiply by 2, subtract 1 alternating: x2, -1, x2, -1, x2
  const start = randInt(2, 5);
  const n1 = start * 2;
  const n2 = n1 - 1;
  const n3 = n2 * 2;
  const n4 = n3 - 1;
  const ans = n4 * 2;
  const items: CellItem[] = [start, n1, n2, n3, n4].map((n): CellItem => ({ type: 'number', value: n }));
  items.push({ type: 'question' });
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(ans), size: 'lg' },
    numericDistractors(ans)
  );
  return {
    id: makeId('num_altop'),
    category: 'numerical',
    subType: 'İki İşlemli Örüntü',
    difficulty,
    gradeMin: 3,
    prompt: 'Sayı örüntüsüne göre "?" yerine hangi sayı gelmelidir?',
    visual: { type: 'sequence', items },
    options,
    correctIndex,
    hint: 'İlk adımda sayı 2 katına çıkmış, sonra 1 azalmış. Bu iki işlem sırayla tekrar ediyor!',
    explanation: `Örüntü "×2, −1, ×2, −1, ×2" şeklinde ilerliyor. Son adımda ${n4} × 2 = ${ans} olur.`,
    parentTip: 'Sayı bir büyüyüp bir küçülüyorsa iki farklı işlemin sırayla uygulandığını hatırlatın.',
  };
}

/** 2. Fruit / Flower Visual Equations (Soru Bankası Sayısal Q5-8, 2. Sınıf) */
export function genFruitEquations(difficulty: Difficulty): Question {
  const [f1, f2, f3] = pickMany(FRUIT_ICONS, 3);

  if (difficulty === 'kolay') {
    const v1 = randInt(2, 6);
    const v2 = randInt(2, 7);
    const ans = v2;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_fr1'),
      category: 'numerical',
      subType: 'Meyve Denklemi',
      difficulty,
      gradeMin: 1,
      prompt: 'Verilen işlemlere göre soru işareti (?) kaçtır?',
      visual: {
        type: 'fruitEquations',
        lines: [
          { left: [{ icon: f1 }, { icon: f1, op: '+' }], right: v1 * 2 },
          { left: [{ icon: f1 }, { icon: f2, op: '+' }], right: v1 + v2 },
        ],
        ask: [{ icon: f2 }],
      },
      options,
      correctIndex,
      hint: `Önce iki aynı ${FRUIT_NAMES[f1]} toplamı ${v1 * 2} ise bir tanesinin kaç olduğunu bul.`,
      explanation: `2 tane ${FRUIT_NAMES[f1]} = ${v1 * 2} olduğuna göre 1 ${FRUIT_NAMES[f1]} = ${v1}’dir. İkinci satırda ${v1} + ${FRUIT_NAMES[f2]} = ${v1 + v2} olduğundan ${FRUIT_NAMES[f2]} = ${v2} olur.`,
      parentTip: 'Bulduğu ilk değeri ikinci satırdaki şeklin üzerine parmağıyla koyarak okumasını isteyin.',
    };
  }

  if (difficulty === 'orta') {
    const v1 = randInt(3, 7);
    const v2 = randInt(2, 8);
    const ans = v1 + v2;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_fr2'),
      category: 'numerical',
      subType: 'İki Adımlı Meyve Denklemi',
      difficulty,
      gradeMin: 2,
      prompt: 'Verilen eşitliklere göre "?" yerine hangi sayı gelmelidir?',
      visual: {
        type: 'fruitEquations',
        lines: [
          { left: [{ icon: f1 }, { icon: f1, op: '+' }, { icon: f1, op: '+' }], right: v1 * 3 },
          { left: [{ icon: f2 }, { icon: f2, op: '+' }, { icon: f1, op: '+' }], right: v2 * 2 + v1 },
        ],
        ask: [{ icon: f1 }, { icon: f2, op: '+' }],
      },
      options,
      correctIndex,
      hint: `İlk satırda 3 tane ${FRUIT_NAMES[f1]} = ${v1 * 3} olduğuna göre 1 tanesi ${v1}’dir.`,
      explanation: `1 ${FRUIT_NAMES[f1]} = ${v1}. İkinci satırda 2 ${FRUIT_NAMES[f2]} + ${v1} = ${v2 * 2 + v1}, yani 2 ${FRUIT_NAMES[f2]} = ${v2 * 2} ve 1 ${FRUIT_NAMES[f2]} = ${v2}. Toplam: ${v1} + ${v2} = ${ans}.`,
      parentTip: 'Her meyvenin değerini kenara not alarak ilerlemek işlem hatasını önler.',
    };
  }

  // Zor: Classic 3-pair sum (a+b, b+c, c+a -> a+b+c = ?) from 2. Sınıf Deneme!
  const v1 = randInt(3, 8);
  const v2 = randInt(3, 8);
  const v3 = randInt(3, 8);
  const s1 = v1 + v2;
  const s2 = v2 + v3;
  const s3 = v3 + v1;
  const ans = v1 + v2 + v3;
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(ans), size: 'lg' },
    [
      { type: 'text', text: String(ans * 2), size: 'lg' },
      { type: 'text', text: String(ans + 2), size: 'lg' },
      { type: 'text', text: String(Math.max(2, ans - 3)), size: 'lg' },
    ]
  );
  return {
    id: makeId('num_fr3'),
    category: 'numerical',
    subType: 'Üçlü Toplam Denklemi',
    difficulty,
    gradeMin: 3,
    prompt: 'Üstteki eşitliklere göre üç şeklin toplamı ("?") kaçtır?',
    visual: {
      type: 'fruitEquations',
      lines: [
        { left: [{ icon: f1 }, { icon: f2, op: '+' }], right: s1 },
        { left: [{ icon: f2 }, { icon: f3, op: '+' }], right: s2 },
        { left: [{ icon: f3 }, { icon: f1, op: '+' }], right: s3 },
      ],
      ask: [{ icon: f1 }, { icon: f2, op: '+' }, { icon: f3, op: '+' }],
    },
    options,
    correctIndex,
    hint: 'Üç eşitliğin sağındaki tüm sayıları toplarsan her meyveden İKİ tane toplamış olursun. Yarısı cevaptır!',
    explanation: `Tüm eşitlikleri toplarsak her şekilden 2’şer tane olur: ${s1} + ${s2} + ${s3} = ${ans * 2}. Yarısını alırsak 3 şeklin toplamı ${ans * 2} ÷ 2 = ${ans} olur.`,
    parentTip: 'Bu şık yöntem tek tek değer aramadan sonuca ulaştırır; “her şekil kaç kez yazılmış?” diye sorun.',
  };
}

/** 3. Balance Scale (Terazi - Soru Bankası Sayısal Q13-16) */
export function genBalanceScale(difficulty: Difficulty): Question {
  const [heavy, light] = pickMany(['apple', 'strawberry', 'pear', 'orange'] as IconKind[], 2);
  const ratio = difficulty === 'kolay' ? pick([2, 3]) : pick([2, 3]);

  if (difficulty === 'kolay') {
    const leftCount = pick([2, 3]);
    const ans = leftCount * ratio;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_bal1'),
      category: 'numerical',
      subType: 'Denge Terazisi',
      difficulty,
      gradeMin: 1,
      prompt: 'İki terazi de dengededir. İkinci terazide "?" yerine kaç meyve gelmelidir?',
      visual: {
        type: 'balanceScale',
        scales: [
          { left: [heavy], right: Array(ratio).fill(light) },
          { left: Array(leftCount).fill(heavy), right: 'question' },
        ],
        askIcon: light,
      },
      options,
      correctIndex,
      hint: `1 ${FRUIT_NAMES[heavy]} = ${ratio} ${FRUIT_NAMES[light]} ise ${leftCount} ${FRUIT_NAMES[heavy]} kaç ${FRUIT_NAMES[light]} eder?`,
      explanation: `İlk teraziden 1 ${FRUIT_NAMES[heavy]} ağırlığının ${ratio} ${FRUIT_NAMES[light]} ağırlığına eşit olduğunu görüyoruz. İkinci terazide ${leftCount} tane ${FRUIT_NAMES[heavy]} olduğundan ${leftCount} × ${ratio} = ${ans} tane ${FRUIT_NAMES[light]} gerekir.`,
      parentTip: 'Her bir büyük meyvenin yerine kaç küçük meyve koyabileceğini parmaklarıyla saydırın.',
    };
  }

  // Orta / Zor: Mixed pan or simplify both sides
  if (difficulty === 'orta') {
    // Scale 1: 1 heavy + 1 light = (ratio + 1) light => cancel 1 light -> 1 heavy = ratio light
    // Scale 2: 2 heavy + 1 light = ? light => 2*ratio + 1
    const ans = 2 * ratio + 1;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_bal2'),
      category: 'numerical',
      subType: 'Sadeleştirmeli Terazi',
      difficulty,
      gradeMin: 2,
      prompt: 'İki terazi de dengededir. İkinci terazide "?" yerine kaç meyve gelmelidir?',
      visual: {
        type: 'balanceScale',
        scales: [
          { left: [heavy, light], right: Array(ratio + 1).fill(light) },
          { left: [heavy, heavy, light], right: 'question' },
        ],
        askIcon: light,
      },
      options,
      correctIndex,
      hint: `İlk terazinin iki kefesinden de birer ${FRUIT_NAMES[light]} çıkarırsan denge bozulmaz!`,
      explanation: `İlk terazide her iki taraftan 1 ${FRUIT_NAMES[light]} eksiltince 1 ${FRUIT_NAMES[heavy]} = ${ratio} ${FRUIT_NAMES[light]} kalır. İkinci terazide 2 ${FRUIT_NAMES[heavy]} + 1 ${FRUIT_NAMES[light]} = ${2 * ratio} + 1 = ${ans} ${FRUIT_NAMES[light]} eder.`,
      parentTip: 'Terazinin iki kefesinden aynı meyveyi eşzamanlı kaldırma fikrini el hareketleriyle canlandırın.',
    };
  }

  // Zor: 2 heavy = 2*ratio light -> 1 heavy + 2 light = ? light (or 3 heavy = ? light)
  const extraLight = 2;
  const ans = ratio + extraLight;
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(ans), size: 'lg' },
    numericDistractors(ans)
  );
  return {
    id: makeId('num_bal3'),
    category: 'numerical',
    subType: 'Oranlı Terazi',
    difficulty,
    gradeMin: 3,
    prompt: 'İki terazi de dengededir. "?" yerine kaç meyve gelmelidir?',
    visual: {
      type: 'balanceScale',
      scales: [
        { left: [heavy, heavy], right: Array(ratio * 2).fill(light) },
        { left: [heavy, light, light], right: 'question' },
      ],
      askIcon: light,
    },
    options,
    correctIndex,
    hint: `İlk terazide 2 ${FRUIT_NAMES[heavy]} = ${ratio * 2} ${FRUIT_NAMES[light]} ise 1 ${FRUIT_NAMES[heavy]} kaç ${FRUIT_NAMES[light]} eder?`,
    explanation: `İlk teraziyi yarıya bölersek 1 ${FRUIT_NAMES[heavy]} = ${ratio} ${FRUIT_NAMES[light]} bulunur. İkinci terazide 1 ${FRUIT_NAMES[heavy]} + 2 ${FRUIT_NAMES[light]} = ${ratio} + 2 = ${ans} ${FRUIT_NAMES[light]} olur.`,
    parentTip: '“İki tanesi bu kadarsa bir tanesi yarısıdır” çıkarımını çocuğun kendisinin söylemesine fırsat verin.',
  };
}

/** 4. 3x3 Sudoku (Color L-piece / Number Plus-piece) & 3x3 Number Table */
export function genSudokuOrTable(difficulty: Difficulty): Question {
  const mode = pick(['sudokuColor', 'sudokuNum', 'table'] as const);

  if (mode === 'sudokuColor') {
    const [c0, c1, c2] = pickMany([PALETTE.green, PALETTE.yellow, PALETTE.blue, PALETTE.red, PALETTE.purple], 3);
    // Valid 3x3 Latin square
    const full = [c0, c1, c2, c1, c2, c0, c2, c0, c1];
    // Missing L-shape: indices 0, 1, 3, 6 (top-left, top-mid, mid-left, bot-left) -> matches 1. Sınıf Q8!
    const grid = full.map((val, idx) => ([0, 1, 3, 6].includes(idx) ? null : val));
    const ansVals = [full[0], full[1], full[3], full[6]];
    const correct: VisualSpec = { type: 'sudokuPiece', shape: 'L', values: ansVals, mode: 'color' };
    const distractors: VisualSpec[] = [
      { type: 'sudokuPiece', shape: 'L', values: [full[0], full[1], full[6], full[3]], mode: 'color' },
      { type: 'sudokuPiece', shape: 'L', values: [full[1], full[0], full[3], full[6]], mode: 'color' },
      { type: 'sudokuPiece', shape: 'L', values: [full[0], full[1], full[3], full[3]], mode: 'color' },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('num_sudc'),
      category: 'numerical',
      subType: 'Renkli Sudoku',
      difficulty,
      gradeMin: 1,
      prompt: 'Sudoku tablosunda her satır ve sütunda her renk bir kez yer almalıdır. Boş yere hangi parça gelmelidir?',
      visual: { type: 'sudokuGrid', size: 3, cells: grid, mode: 'color' },
      options,
      correctIndex,
      hint: 'Önce sadece bir tane boşluğu kalan en alt satırdan ve orta satırdan başla!',
      explanation: `En alt satırda ${COLOR_NAMES[full[7]]} ve ${COLOR_NAMES[full[8]]} var, o hâlde sol alt ${COLOR_NAMES[full[6]]} olur. Orta satırda sol orta ${COLOR_NAMES[full[3]]}, ilk sütunun üstü ise ${COLOR_NAMES[full[0]]} olur.`,
      parentTip: 'Sudoku çözerken daima en çok dolu olan satır veya sütundan başlama alışkanlığı kazandırın.',
    };
  }

  if (mode === 'sudokuNum') {
    const base = randInt(5, 7);
    const [n0, n1, n2] = [base, base + 1, base + 2];
    const full = [n0, n1, n2, n1, n2, n0, n2, n0, n1];
    // Missing plus-shape (top-mid=1, mid-left=3, mid-right=5, bot-mid=7) -> matches 2. Hafta Q10 / 2. Sınıf!
    const grid = full.map((val, idx) => ([1, 3, 5, 7].includes(idx) ? null : val));
    const ansVals = [full[1], full[3], full[5], full[7]]; // [n1, n1, n0, n0]
    const correct: VisualSpec = { type: 'sudokuPiece', shape: 'plus', values: ansVals, mode: 'number' };
    const distractors: VisualSpec[] = [
      { type: 'sudokuPiece', shape: 'plus', values: [n0, n1, n0, n1], mode: 'number' },
      { type: 'sudokuPiece', shape: 'plus', values: [n1, n0, n1, n0], mode: 'number' },
      { type: 'sudokuPiece', shape: 'plus', values: [n2, n1, n0, n0], mode: 'number' },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('num_sudn'),
      category: 'numerical',
      subType: 'Sayı Sudokusu',
      difficulty,
      gradeMin: 2,
      prompt: 'Tablo hangisiyle tamamlanırsa her satır ve sütunda tüm sayılar birer kez yer alır?',
      visual: { type: 'sudokuGrid', size: 3, cells: grid, mode: 'number' },
      options,
      correctIndex,
      hint: `Her satırda ve sütunda ${n0}, ${n1} ve ${n2} sayılarının tamamı bulunmalı. Üst satırda hangi sayı eksik?`,
      explanation: `Üst satırda eksik sayı ${full[1]}, alt satırda ${full[7]}, sol sütunda ${full[3]} ve sağ sütunda ${full[5]} olmalıdır.`,
      parentTip: 'Üstteki ve alttaki tek boşlukları hemen bulup şıklarda eleme yapmak çok hız kazandırır.',
    };
  }

  // 3x3 arithmetic table (row sum / multiplication / double sum)
  const op: 'add' | 'mul' | 'doubleSum' = difficulty === 'kolay' ? 'add' : difficulty === 'orta' ? 'mul' : 'doubleSum';
  const rows: [number, number, number][] = [];
  for (let r = 0; r < 3; r++) {
    const a = randInt(2, op === 'mul' ? 5 : 8);
    const b = randInt(1, op === 'mul' ? 5 : 7);
    const c = op === 'add' ? a + b : op === 'mul' ? a * b : (a + b) * 2;
    rows.push([a, b, c]);
  }
  const ans = rows[2][2];
  const cells: CellItem[] = rows.flatMap((row, r) =>
    row.map((v, c): CellItem => (r === 2 && c === 2 ? { type: 'question' } : { type: 'number', value: v }))
  );
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(ans), size: 'lg' },
    numericDistractors(ans)
  );
  const hintText =
    op === 'add'
      ? 'Her satırdaki ilk iki sayıyı toplayınca üçüncü sayı çıkıyor!'
      : op === 'mul'
      ? 'Her satırdaki ilk iki sayıyı çarpınca üçüncü sayı çıkıyor!'
      : 'Her satırdaki ilk iki sayıyı toplayıp 2 ile çarpınca üçüncü sayı çıkıyor!';

  return {
    id: makeId('num_tbl'),
    category: 'numerical',
    subType: 'Sayı Tablosu Kuralı',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: 'Tablodaki satır kuralına göre "?" yerine hangi sayı gelmelidir?',
    visual: { type: 'matrix', rows: 3, cols: 3, cells },
    options,
    correctIndex,
    hint: hintText,
    explanation:
      op === 'add'
        ? `Her satırda ilk iki sayı toplanıyor. Son satırda: ${rows[2][0]} + ${rows[2][1]} = ${ans}.`
        : op === 'mul'
        ? `Her satırda ilk iki sayı çarpılıyor. Son satırda: ${rows[2][0]} × ${rows[2][1]} = ${ans}.`
        : `Her satırda ilk iki sayının toplamının 2 katı alınmış. Son satırda: (${rows[2][0]} + ${rows[2][1]}) × 2 = ${ans}.`,
    parentTip: 'Tablo sorularında kuralın soldan sağa mı yoksa yukarıdan aşağıya mı işlediğini birlikte test edin.',
  };
}

/** 5. Analog Clock (3. Sınıf Zamanı Ölçme), 3D Cube Counting, & Word Math Problems */
export function genClockBlocksOrWordMath(difficulty: Difficulty): Question {
  const mode = pick(['clock', 'blocks', 'word'] as const);

  if (mode === 'clock') {
    const hour = randInt(1, 11);
    const minute = difficulty === 'kolay' ? pick([0, 30]) : pick([15, 20, 35, 45, 50]);
    const askAfternoon = difficulty !== 'kolay';
    const pad = (n: number) => String(n).padStart(2, '0');
    const ansText = askAfternoon ? `${pad(hour + 12)}.${pad(minute)}` : `${pad(hour)}.${pad(minute)}`;
    const wrong1 = askAfternoon ? `${pad(hour)}.${pad(minute)}` : `${pad(((hour % 12) + 1))}.${pad(minute)}`;
    const wrong2 = askAfternoon
      ? `${pad(hour + 11)}.${pad(minute)}`
      : `${pad(hour)}.${pad((minute + 15) % 60)}`;
    const wrong3 = askAfternoon
      ? `${pad(hour + 12)}.${pad((minute + 15) % 60)}`
      : `${pad(hour === 1 ? 12 : hour - 1)}.${pad(minute)}`;

    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: ansText, size: 'lg' },
      [
        { type: 'text', text: wrong1, size: 'lg' },
        { type: 'text', text: wrong2, size: 'lg' },
        { type: 'text', text: wrong3, size: 'lg' },
      ]
    );
    return {
      id: makeId('num_clk'),
      category: 'numerical',
      subType: askAfternoon ? 'Öğleden Sonra Saati' : 'Saat Okuma',
      difficulty,
      gradeMin: askAfternoon ? 2 : 1,
      prompt: askAfternoon
        ? 'Saatin gösterdiği zamanın ÖĞLEDEN SONRA okunuşu hangisidir?'
        : 'Akrep ve yelkovanın gösterdiği saat kaçtır?',
      visual: {
        type: 'clock',
        hour,
        minute,
        label: askAfternoon ? `Öğleden önce: ${pad(hour)}.${pad(minute)}` : undefined,
      },
      options,
      correctIndex,
      hint: askAfternoon
        ? 'Öğleden sonra saatini bulmak için saat kısmına 12 ekleriz, dakika aynen kalır!'
        : 'Kısa kol (akrep) saati, uzun kol (yelkovan) ise beşer beşer sayılan dakikayı gösterir.',
      explanation: askAfternoon
        ? `Öğleden önce ${pad(hour)}.${pad(minute)} olan saate 12 eklediğimizde ${hour} + 12 = ${hour + 12}, yani ${ansText} olur.`
        : `Akrep ${hour}’i, yelkovan ise ${minute} dakikayı gösterdiği için saat ${ansText}’tir.`,
      parentTip: 'Evdeki duvar saatinde “öğleden sonra olsaydı kaç olurdu?” oyunu oynayarak pekiştirebilirsiniz.',
    };
  }

  if (mode === 'blocks') {
    // 3D Isometric Cube Counting with guaranteed visible support (no floating cubes!)
    const layouts: { blocks: [number, number, number][]; color: string }[] = [
      {
        // 7 cubes
        blocks: [
          [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0],
          [0, 0, 1], [1, 0, 1],
        ],
        color: PALETTE.green,
      },
      {
        // 8 cubes (like 1. Hafta Q7)
        blocks: [
          [0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 2, 0], [1, 2, 0],
          [1, 0, 1], [2, 2, 1],
        ],
        color: PALETTE.green,
      },
      {
        // 9 cubes
        blocks: [
          [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0],
          [0, 0, 1], [1, 0, 1], [0, 1, 1],
          [0, 0, 2],
        ],
        color: PALETTE.blue,
      },
      {
        // 10 cubes (like 2. Hafta Q12)
        blocks: [
          [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0],
          [0, 0, 1], [0, 1, 1], [2, 0, 1],
          [0, 0, 2],
        ],
        color: PALETTE.orange,
      },
    ];
    const chosen =
      difficulty === 'kolay'
        ? layouts[0]
        : difficulty === 'orta'
        ? pick([layouts[1], layouts[2]])
        : layouts[3];
    const ans = chosen.blocks.length;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(ans), size: 'lg' },
      numericDistractors(ans)
    );
    return {
      id: makeId('num_blk'),
      category: 'numerical',
      subType: 'Küp Sayma',
      difficulty,
      gradeMin: 1,
      prompt: 'Yukarıdaki yapı toplam kaç tane birim küpten oluşmaktadır? (Altta görünmeyen destek küpleri unutma!)',
      visual: { type: 'isoBlocks', blocks: chosen.blocks, color: chosen.color },
      options,
      correctIndex,
      hint: 'Küpleri kat kat say: Önce en alt (1.) kattaki küpleri, sonra 2. ve 3. kattaki küpleri topla.',
      explanation: `Üstteki her küpün altında mutlaka bir destek küpü bulunur. Katları tek tek saydığımızda toplam ${ans} birim küp vardır.`,
      parentTip: 'Lego veya küp şekerlerle aynı şekli masada kurup saymak 3 boyutlu küp saymayı çok kolaylaştırır.',
    };
  }

  // Word math problems (modeled on Tülay'ın fındıkları, tren yolu, kitap okuma!)
  const templates: (() => { prompt: string; ans: number; hint: string; explanation: string })[] = [
    () => {
      const friends = randInt(3, 5);
      const each = pick([4, 5, 6]);
      const ans = (friends + 1) * each;
      return {
        prompt: `Zeynep parka gittiğinde ${friends} arkadaşını görüp yanlarına gidiyor. Getirdiği fındıkları aralarında eşit paylaşıyorlar. Her birine ${each} fındık düştüğüne göre Zeynep kaç fındık getirmiştir?`,
        ans,
        hint: 'Dikkat! Fındıkları paylaşanların arasında Zeynep’in kendisi de var!',
        explanation: `Zeynep ve ${friends} arkadaşı toplam ${friends + 1} kişidir. Her biri ${each} fındık aldığına göre ${friends + 1} × ${each} = ${ans} fındık getirmiştir.`,
      };
    },
    () => {
      const perDay = pick([5, 10, 12]);
      const weeks = pick([1, 2]);
      const days = weeks * 7;
      const ans = perDay * days;
      return {
        prompt: `Her gün ${perDay} sayfa kitap okuyan bir öğrenci ${weeks === 1 ? 'bir haftada' : 'iki haftada'} toplam kaç sayfa kitap okur?`,
        ans,
        hint: `1 hafta 7 gündür. ${weeks === 2 ? 'İki hafta 14 gün eder!' : ''}`,
        explanation: `${weeks} hafta = ${days} gündür. Her gün ${perDay} sayfa okuduğuna göre ${days} × ${perDay} = ${ans} sayfa okur.`,
      };
    },
    () => {
      const a = randInt(25, 55);
      const b = randInt(20, 45);
      const c = randInt(15, 40);
      const ans = a + b + c;
      return {
        prompt: `İki şehir arasında giden bir tren önce ${a} km gidip mola veriyor. Moladan sonra ${b} km daha gidiyor. Varmasına ${c} km kaldığına göre iki şehir arası toplam kaç kilometredir?`,
        ans,
        hint: 'Gidilen tüm yolları ve kalan yolu toplamalısın.',
        explanation: `Toplam mesafe = ${a} + ${b} + ${c} = ${ans} km’dir.`,
      };
    },
    () => {
      const boys = randInt(4, 9);
      const diff = pick([2, 4, 6]);
      const total = boys * 2 + diff;
      return {
        prompt: `Bir sınıfta toplam ${total} öğrenci vardır. Kızların sayısı erkeklerin sayısından ${diff} fazladır. Bu sınıfta kaç erkek öğrenci vardır?`,
        ans: boys,
        hint: `Önce toplam sayıdan fazlalık olan ${diff} kişiyi çıkar, sonra kalanı ikiye böl!`,
        explanation: `${total} − ${diff} = ${total - diff}. Eşit paylaşınca ${total - diff} ÷ 2 = ${boys} erkek öğrenci bulunur (${boys + diff} kız + ${boys} erkek = ${total}).`,
      };
    },
  ];

  const chosen = difficulty === 'kolay' ? pick([templates[0], templates[1]]) : pick(templates);
  const prob = chosen();
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(prob.ans), size: 'lg' },
    numericDistractors(prob.ans, 10)
  );
  return {
    id: makeId('num_wrd'),
    category: 'numerical',
    subType: 'Problem Çözme',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: prob.prompt,
    visual: { type: 'none' },
    options,
    correctIndex,
    hint: prob.hint,
    explanation: prob.explanation,
    parentTip: 'Problemi çocuğunuza kendi cümleleriyle özetletip sonra işleme geçmesini sağlayın.',
  };
}
