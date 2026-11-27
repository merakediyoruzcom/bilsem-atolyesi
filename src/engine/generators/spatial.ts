import type { Difficulty, Question, VisualSpec } from '../../types/bilsem';
import { buildShuffledOptions, COLOR_NAMES, makeId, PALETTE, pick, pickMany, randInt } from '../rng';

type GridArr = (string | null)[];

function rotateGridCW(cells: GridArr, size: number): GridArr {
  const out: GridArr = new Array(size * size).fill(null);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      out[c * size + (size - 1 - r)] = cells[r * size + c];
    }
  }
  return out;
}

function mirrorGridH(cells: GridArr, size: number): GridArr {
  const out: GridArr = new Array(size * size).fill(null);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      out[r * size + (size - 1 - c)] = cells[r * size + c];
    }
  }
  return out;
}

function mirrorGridV(cells: GridArr, size: number): GridArr {
  const out: GridArr = new Array(size * size).fill(null);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      out[(size - 1 - r) * size + c] = cells[r * size + c];
    }
  }
  return out;
}

function gridKey(cells: GridArr): string {
  return cells.map((c) => c ?? '_').join(',');
}

function buildAsymmetricGrid(size: 3 | 4, withAccent: boolean): GridArr {
  const main = PALETTE.blue;
  const accent = PALETTE.orange;
  for (let attempt = 0; attempt < 40; attempt++) {
    const cells: GridArr = new Array(size * size).fill(null);
    const targetCount = size === 3 ? randInt(4, 5) : randInt(6, 7);
    const idxs = pickMany(
      Array.from({ length: size * size }, (_, i) => i),
      targetCount
    );
    idxs.forEach((idx, i) => {
      cells[idx] = withAccent && i === 0 ? accent : main;
    });

    const r90 = rotateGridCW(cells, size);
    const r180 = rotateGridCW(r90, size);
    const r270 = rotateGridCW(r180, size);
    const mh = mirrorGridH(cells, size);
    const mv = mirrorGridV(cells, size);

    const rotKeys = new Set([gridKey(cells), gridKey(r90), gridKey(r180), gridKey(r270)]);
    // Ensure all 4 rotations are distinct AND horizontal/vertical mirrors are not rotations!
    if (rotKeys.size === 4 && !rotKeys.has(gridKey(mh)) && !rotKeys.has(gridKey(mv))) {
      return cells;
    }
  }
  // Fallback guaranteed asymmetric L with accent
  return size === 3
    ? [accent, main, null, main, null, null, main, null, null]
    : [accent, main, null, null, main, null, null, null, main, main, null, null, null, null, null, null];
}

/** 1. Grid Shape Rotation (Soru Bankası Döndürme Test 1-3 Q1-8) */
export function genGridRotation(difficulty: Difficulty): Question {
  const size: 3 | 4 = difficulty === 'kolay' ? 3 : 4;
  const withAccent = difficulty !== 'kolay';
  const base = buildAsymmetricGrid(size, withAccent);

  const turns = pick([1, 2, 3]);
  let rotated = base;
  for (let i = 0; i < turns; i++) rotated = rotateGridCW(rotated, size);

  const mh = mirrorGridH(base, size);
  const mv = mirrorGridV(base, size);
  const mh90 = rotateGridCW(mh, size);
  // Also make a slightly mutated distractor
  const mutated = [...rotated];
  const emptyIdx = mutated.findIndex((c) => c === null);
  const filledIdx = mutated.findIndex((c) => c === PALETTE.blue);
  if (emptyIdx >= 0 && filledIdx >= 0) {
    mutated[emptyIdx] = PALETTE.blue;
    mutated[filledIdx] = null;
  }

  const correct: VisualSpec = { type: 'pixelGrid', size, cells: rotated };
  const distractors: VisualSpec[] = [
    { type: 'pixelGrid', size, cells: mh },
    { type: 'pixelGrid', size, cells: mv },
    { type: 'pixelGrid', size, cells: mh90 },
    { type: 'pixelGrid', size, cells: mutated },
  ];

  const { options, correctIndex } = buildShuffledOptions(correct, distractors);
  const deg = turns * 90;

  return {
    id: makeId('spa_rot'),
    category: 'spatial',
    subType: 'Şekil Döndürme',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: 'Aşağıdakilerden hangisi verilen şeklin döndürülmüş hâlidir?',
    visual: { type: 'pixelGrid', size, cells: base },
    options,
    correctIndex,
    hint: withAccent
      ? 'Önce turuncu karenin döndüğünde hangi köşeye/kenara geleceğini ve yanındaki mavi kareleri takip et.'
      : 'Şekli bir direksiyon gibi sağa veya sola çevirdiğini hayal et; parçaların sırası bozulmamalı.',
    explanation: `Verilen şekil saat yönünde ${deg}° döndürüldüğünde doğru seçenekteki şekil elde edilir. Diğer seçenekler aynalanmış veya kare yerleri değiştirilmiş hâllerdir.`,
    parentTip: 'Kağıdı veya ekranı çevirmeden önce sadece bir uç noktayı takip etmesini isteyin.',
  };
}

/** 2. Mirror & Water Reflection (Pixel Grid + Turkish Words like AİLE / KONYA / MUCİT) */
export function genReflection(difficulty: Difficulty): Question {
  const useWord = pick([true, false]);

  if (useWord) {
    const wordsByDiff: Record<Difficulty, string[]> = {
      kolay: ['AİLE', 'ELMA', 'KALE', 'OKUL', 'MASA'],
      orta: ['KONYA', 'BURSA', 'ORDU', 'KİTAP', 'GÜNEŞ'],
      zor: ['MUCİT', 'BİLSEM', 'ANKARA', 'DENİZ'],
    };
    const word = pick(wordsByDiff[difficulty]);
    const correct: VisualSpec = { type: 'wordReflection', word, axis: 'water', transform: 'flipY' };
    const distractors: VisualSpec[] = [
      { type: 'wordReflection', word, axis: 'water', transform: 'none' },
      { type: 'wordReflection', word, axis: 'water', transform: 'rotate180' },
      { type: 'wordReflection', word, axis: 'water', transform: 'partialFlip' },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);

    return {
      id: makeId('spa_wordref'),
      category: 'spatial',
      subType: 'Kelime Su Yansıması',
      difficulty,
      gradeMin: 1,
      prompt: `“${word}” yazısının sudaki yansıması (yatay simetrisi) hangi seçenekte doğru verilmiştir?`,
      visual: { type: 'wordReflection', word, axis: 'water', transform: 'none', showWater: true },
      options,
      correctIndex,
      hint: 'Sudaki yansımada harflerin sırası (soldan sağa) değişmez; sadece her harf baş aşağı ters döner!',
      explanation: `Su yansımasında kelimenin ilk harfi (“${word[0]}”) yine en solda kalır, son harfi (“${word[word.length - 1]}”) yine en sağda kalır; ancak tüm harfler yukarıdan aşağıya doğru ters döner.`,
      parentTip: 'Bir kağıda kelimeyi yazıp alt kenarından öne doğru katlayarak su yansımasını canlı gösterebilirsiniz.',
    };
  }

  const size: 3 | 4 = difficulty === 'kolay' ? 3 : 4;
  const axis: 'right' | 'bottom' = difficulty === 'zor' ? pick(['right', 'bottom']) : 'right';
  const base = buildAsymmetricGrid(size, difficulty !== 'kolay');
  const ans = axis === 'right' ? mirrorGridH(base, size) : mirrorGridV(base, size);
  const wrongAxis = axis === 'right' ? mirrorGridV(base, size) : mirrorGridH(base, size);
  const rot90 = rotateGridCW(base, size);
  const rot180 = rotateGridCW(rot90, size);

  const correct: VisualSpec = { type: 'pixelGrid', size, cells: ans };
  const distractors: VisualSpec[] = [
    { type: 'pixelGrid', size, cells: base },
    { type: 'pixelGrid', size, cells: wrongAxis },
    { type: 'pixelGrid', size, cells: rot90 },
    { type: 'pixelGrid', size, cells: rot180 },
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('spa_mir'),
    category: 'spatial',
    subType: axis === 'right' ? 'Ayna Yansıması' : 'Su Yansıması',
    difficulty,
    gradeMin: 1,
    prompt:
      axis === 'right'
        ? 'Kesikli çizgi bir aynadır. Şeklin aynadaki görüntüsü hangisidir?'
        : 'Kesikli çizgi su yüzeyidir. Şeklin sudaki yansıması hangisidir?',
    visual: { type: 'pixelGrid', size, cells: base, mirrorAxis: axis },
    options,
    correctIndex,
    hint:
      axis === 'right'
        ? 'Aynaya en yakın olan kareler, yansımada da aynaya (sol kenara) en yakın olmalıdır.'
        : 'Su çizgisine en yakın olan alt satır, yansımada en üst satıra geçer.',
    explanation:
      axis === 'right'
        ? 'Dikey ayna yansımasında sol ve sağ taraflar tam tersine döner, yukarı-aşağı konum ise aynı kalır.'
        : 'Yatay su yansımasında üst ve alt satırlar yer değiştirir, sol ve sağ konum aynı kalır.',
    parentTip: 'Küçük bir el aynasını kesikli çizgiye tutarak cevabı birlikte doğrulamak çok etkilidir.',
  };
}

// 11 valid hexomino cube nets (normalized [r, c])
const VALID_NETS: [number, number][][] = [
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]],
  [[0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0]],
];

const INVALID_NETS: [number, number][][] = [
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], // 2x3 block
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [0, 3]], // U shape (both flaps on top)
  [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 2]], // 2x2 square inside
  [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 0]], // 5 in a row
  [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1], [2, 2]], // 2x2 cluster
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [0, 3]], // both on same side
];

/** 3. Cube Nets (Valid/Invalid or Opposite Faces) */
export function genCubeNet(difficulty: Difficulty): Question {
  if (difficulty === 'orta' && pick([true, false])) {
    // Classic 1-2-3-4 cross with 5 on top, 6 on bottom: which faces are adjacent / opposite?
    const labels = ['1', '2', '3', '4', '5', '6'];
    const netCells = [
      { r: 0, c: 1, label: labels[4], color: '#EFF6FF' },
      { r: 1, c: 0, label: labels[0], color: '#FFFFFF' },
      { r: 1, c: 1, label: labels[1], color: '#FFFFFF' },
      { r: 1, c: 2, label: labels[2], color: '#FFFFFF' },
      { r: 1, c: 3, label: labels[3], color: '#FFFFFF' },
      { r: 2, c: 1, label: labels[5], color: '#EFF6FF' },
    ];
    // Opposites: (1,3), (2,4), (5,6). Adjacent pair example: (3,6), (1,5), (4,6)
    const askAdjacent = pick([true, false]);
    if (askAdjacent) {
      const adj = pick(['3 - 6', '1 - 5', '4 - 5', '3 - 5']);
      const correct: VisualSpec = { type: 'text', text: adj, size: 'lg' };
      const distractors: VisualSpec[] = [
        { type: 'text', text: '1 - 3', size: 'lg' },
        { type: 'text', text: '2 - 4', size: 'lg' },
        { type: 'text', text: '5 - 6', size: 'lg' },
      ];
      const { options, correctIndex } = buildShuffledOptions(correct, distractors);
      return {
        id: makeId('spa_netadj'),
        category: 'spatial',
        subType: 'Küp Yüzey Komşuluğu',
        difficulty,
        gradeMin: 2,
        prompt: 'Açık hâli verilen küp katlandığında hangi iki yüzey YAN YANA (komşu) gelir?',
        visual: { type: 'cubeNet', cells: netCells },
        options,
        correctIndex,
        hint: 'Birer kare atlayarak baktığımız yüzeyler (1-3, 2-4, 5-6) birbirinin tam karşısına gelir, yan yana olamaz.',
        explanation: `Bu açınımda 1 ile 3, 2 ile 4 ve 5 ile 6 karşılıklı (zıt) yüzeylerdir. Bu yüzden sadece ${adj} yüzeyleri katlandığında yan yana gelir.`,
        parentTip: 'Kağıttan bir küp açınımı kesip rakamları yazarak katlamak 3 boyutlu algıyı hızla güçlendirir.',
      };
    }

    const oppPair = pick([
      { ask: '1', ans: '3', wrong: ['2', '5', '6'] },
      { ask: '2', ans: '4', wrong: ['1', '3', '5'] },
      { ask: '5', ans: '6', wrong: ['1', '2', '4'] },
    ]);
    const correct: VisualSpec = { type: 'text', text: oppPair.ans, size: 'lg' };
    const distractors: VisualSpec[] = oppPair.wrong.map((w) => ({ type: 'text', text: w, size: 'lg' }));
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('spa_netopp'),
      category: 'spatial',
      subType: 'Küp Karşılıklı Yüzey',
      difficulty,
      gradeMin: 2,
      prompt: `Açık hâli verilen küp katlandığında “${oppPair.ask}” numaralı yüzeyin tam KARŞISINA hangi rakam gelir?`,
      visual: { type: 'cubeNet', cells: netCells },
      options,
      correctIndex,
      hint: 'Küp açınımında aynı doğrultuda bir kare atlayarak gidilen yüzler birbirinin karşısına gelir.',
      explanation: `Aynı sırada bir kare atladığımızda ${oppPair.ask} ile ${oppPair.ans} birbirinin tam karşısına denk gelir.`,
      parentTip: '“Bir atla, karşıyı bul” kuralını birlikte tekrar edin.',
    };
  }

  const askCannot = difficulty === 'zor';
  if (askCannot) {
    const validThree = pickMany(VALID_NETS, 3);
    const invalidOne = pick(INVALID_NETS);
    const toSpec = (coords: [number, number][]): VisualSpec => ({
      type: 'cubeNet',
      cells: coords.map(([r, c]) => ({ r, c, color: '#FFFFFF' })),
    });
    const { options, correctIndex } = buildShuffledOptions(toSpec(invalidOne), validThree.map(toSpec));
    return {
      id: makeId('spa_netno'),
      category: 'spatial',
      subType: 'Küp Açınımı (Olmaz)',
      difficulty,
      gradeMin: 3,
      prompt: 'Aşağıdaki şekillerden hangisi katlandığında küp OLMAZ?',
      visual: { type: 'none' },
      options,
      correctIndex,
      hint: 'İki kare aynı tarafa katlanıp üst üste biniyorsa veya 2×2 kare blok oluşuyorsa o şekil küp olmaz.',
      explanation: 'Doğru seçenekteki şekil katlandığında bazı yüzler üst üste biner ve küpün bir tarafı açık kalır; diğer üçü geçerli küp açınımıdır.',
      parentTip: 'Kareli defterden bu açınımları kesip katlayarak hangisinin kapanmadığını birlikte keşfedin.',
    };
  }

  const validOne = pick(VALID_NETS);
  const invalidThree = pickMany(INVALID_NETS, 3);
  const toSpec = (coords: [number, number][]): VisualSpec => ({
    type: 'cubeNet',
    cells: coords.map(([r, c]) => ({ r, c, color: '#FFFFFF' })),
  });
  const { options, correctIndex } = buildShuffledOptions(toSpec(validOne), invalidThree.map(toSpec));
  return {
    id: makeId('spa_netyes'),
    category: 'spatial',
    subType: 'Küp Açınımı',
    difficulty,
    gradeMin: 1,
    prompt: 'Aşağıdaki şekillerden hangisi katlandığında bir KÜP oluşturur?',
    visual: { type: 'none' },
    options,
    correctIndex,
    hint: 'Bir küpün 6 yüzü vardır. Üst ve alt kapaklar orta şeridin farklı taraflarında olmalıdır.',
    explanation: 'Doğru seçenekteki açınımın 6 yüzü üst üste binmeden kapanarak tam bir küp oluşturur.',
    parentTip: 'Çocuğunuzla ortadaki kareyi “taban” seçip diğer kareleri yukarı katlamayı hayal edin.',
  };
}

/** 4. 3D Isometric Cube Rotation Sequence (1. Hafta Q8, 1. Sınıf Q19, 2. Sınıf) */
export function genIsoCubeRotation(difficulty: Difficulty): Question {
  const [fixedColor, c0, c1, c2, c3] = pickMany(
    [PALETTE.red, PALETTE.blue, PALETTE.green, PALETTE.yellow, PALETTE.purple, PALETTE.orange],
    5
  );
  const fixedFace = pick(['front', 'top'] as const);

  // If front is fixed, rotating clockwise around front axis moves: top -> right -> bottom -> left -> top
  // So step 0: top=c0, right=c3; step 1: top=c1, right=c0; step 2: top=c2, right=c1; step 3: top=c3, right=c2
  const ring = [c0, c1, c2, c3];
  const cubes =
    fixedFace === 'front'
      ? [0, 1, 2, 3].map((i) => ({
          front: fixedColor,
          top: ring[i],
          right: ring[(i + 3) % 4],
        }))
      : [0, 1, 2, 3].map((i) => ({
          top: fixedColor,
          front: ring[i],
          right: ring[(i + 3) % 4],
        }));

  const qIndex = difficulty === 'zor' ? 2 : 3;
  const ans = cubes[qIndex];

  const correct: VisualSpec = { type: 'isoCube', ...ans };
  const distractors: VisualSpec[] = [
    { type: 'isoCube', top: ans.right, front: ans.front, right: ans.top },
    { type: 'isoCube', top: fixedFace === 'top' ? fixedColor : c1, front: fixedFace === 'front' ? fixedColor : c1, right: c2 },
    { type: 'isoCube', ...cubes[(qIndex + 2) % 4] },
    { type: 'isoCube', top: c2, front: c0, right: fixedColor },
  ];

  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('spa_cuberot'),
    category: 'spatial',
    subType: 'Küp Döndürme Örüntüsü',
    difficulty,
    gradeMin: 2,
    prompt: 'Küp belirli bir kurala göre döndürülmektedir. "?" yerine hangi küp gelmelidir?',
    visual: { type: 'isoCubeSequence', cubes, questionIndex: qIndex },
    options,
    correctIndex,
    hint:
      fixedFace === 'front'
        ? `Öndeki ${COLOR_NAMES[fixedColor]} yüz hiç değişmiyor! Üstteki renk her adımda sağ yana geçiyor.`
        : `Üstteki ${COLOR_NAMES[fixedColor]} yüz hep sabit! Öndeki renk her adımda sağ yana kayıyor.`,
    explanation:
      fixedFace === 'front'
        ? `Öndeki ${COLOR_NAMES[fixedColor]} yüz sabit kalırken küp sağa doğru devrilerek dönüyor: bir önceki küpün üstündeki renk sıradaki küpün sağ yanına geçiyor.`
        : `Üstteki ${COLOR_NAMES[fixedColor]} yüz sabit kalırken küp yan dönüyor: bir önceki küpün ön yüzü sıradaki küpün sağ yanına geçiyor.`,
    parentTip: 'Evdeki bir kutuyu veya zar/küpü aynı şekilde çevirerek yüzlerin geçişini gösterin.',
  };
}

/** 5. Paper Folding & Cutting OR Overlapping Frame Layer Order */
export function genPaperOrLayers(difficulty: Difficulty): Question {
  const mode = pick(['paper', 'layers'] as const);

  if (mode === 'paper') {
    if (difficulty === 'kolay') {
      // Folded twice (quarter circle) + 1 inner circle cut -> 4 symmetric circles!
      const isSquare = pick([true, false]);
      const shape = isSquare ? 'square' : 'circle';
      const correct: VisualSpec = {
        type: 'paperResult',
        holes: [
          { shape, x: 26, y: 26 },
          { shape, x: 54, y: 26 },
          { shape, x: 26, y: 54 },
          { shape, x: 54, y: 54 },
        ],
      };
      const distractors: VisualSpec[] = [
        {
          type: 'paperResult',
          holes: [
            { shape, x: 26, y: 40 },
            { shape, x: 54, y: 40 },
          ],
        },
        {
          type: 'paperResult',
          holes: [
            { shape, x: 24, y: 40 },
            { shape, x: 40, y: 40 },
            { shape, x: 56, y: 40 },
          ],
        },
        {
          type: 'paperResult',
          holes: [{ shape, x: 52, y: 28 }],
        },
      ];
      const { options, correctIndex } = buildShuffledOptions(correct, distractors);
      return {
        id: makeId('spa_paper2'),
        category: 'spatial',
        subType: 'Kağıt Katlama ve Kesme',
        difficulty,
        gradeMin: 1,
        prompt: 'Daire şeklindeki kağıt sırasıyla iki kez katlanıp ortasından kesiliyor. Kağıt açıldığında nasıl görünür?',
        visual: { type: 'paperFold', folds: 2, cutCircleInner: !isSquare, cutSquareInner: isSquare },
        options,
        correctIndex,
        hint: 'Kağıt 2 kez katlandığında 4 kat üst üste gelir. Tek delik açınca kaç delik oluşur?',
        explanation: 'Kağıt ikiye, sonra tekrar ikiye katlanınca 4 eş parça üst üste gelir. Tek kesik açıldığında her çeyrekte bir tane olmak üzere toplam 4 simetrik delik oluşur.',
        parentTip: 'Bir kağıttan daire kesip gerçekten iki kez katlayarak makasla deneyin!',
      };
    }

    // 1. Sınıf Q4 style: Folded once horizontally, half-circle on fold line + square inside -> 1 full circle on left + 2 squares on right!
    const correct: VisualSpec = {
      type: 'paperResult',
      holes: [
        { shape: 'circle', x: 26, y: 40 },
        { shape: 'square', x: 54, y: 25 },
        { shape: 'square', x: 54, y: 55 },
      ],
    };
    const distractors: VisualSpec[] = [
      {
        type: 'paperResult',
        holes: [
          { shape: 'circle', x: 26, y: 40 },
          { shape: 'square', x: 54, y: 55 },
        ],
      },
      {
        type: 'paperResult',
        holes: [
          { shape: 'halfCircle', x: 26, y: 40 },
          { shape: 'square', x: 54, y: 25 },
          { shape: 'square', x: 54, y: 55 },
        ],
      },
      {
        type: 'paperResult',
        holes: [
          { shape: 'square', x: 26, y: 40 },
          { shape: 'square', x: 54, y: 25 },
          { shape: 'square', x: 54, y: 55 },
        ],
      },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('spa_paper1'),
      category: 'spatial',
      subType: 'Kağıt Katlama ve Kesme',
      difficulty,
      gradeMin: 2,
      prompt: 'Daire şeklindeki kağıt ortadan ikiye katlanıp kesikli yerlerden kesiliyor. Kağıt açılınca nasıl görünür?',
      visual: { type: 'paperFold', folds: 1, cutHalfCircleOnFold: true, cutSquareInner: true },
      options,
      correctIndex,
      hint: 'Katlama çizgisinden kesilen yarım daire açılınca tam bir daireye dönüşür. İçerideki kare ise iki tane olur!',
      explanation: 'Katlama çizgisi üzerindeki yarım daire kesimi açılınca solda tam bir daire oluşturur. Sağdaki kare kesimi ise simetriden dolayı hem üstte hem altta iki kare oluşturur.',
      parentTip: 'Katlama çizgisinden kesilen şekillerin iki katına büyüyüp birleştiğini uygulamalı gösterin.',
    };
  }

  // Overlapping Frame Layer Order (1. Sınıf Q20 style)
  const palette = pickMany([PALETTE.red, PALETTE.blue, PALETTE.green, PALETTE.orange], 4);
  const items: { kind: 'square' | 'circle' | 'triangle'; color: string; x: number; y: number; size: number }[] = [
    { kind: 'triangle', color: palette[0], x: 18, y: 28, size: 96 },
    { kind: 'square', color: palette[1], x: 76, y: 50, size: 86 },
    { kind: 'circle', color: palette[2], x: 108, y: 16, size: 84 },
    { kind: 'square', color: palette[3], x: 152, y: 38, size: 82 },
  ];
  // Shuffle drawing order (bottom to top)
  const drawOrder = pickMany([0, 1, 2, 3], difficulty === 'kolay' ? 3 : 4).map((i) => items[i]);
  // Top-to-bottom list is reverse of drawOrder!
  const topToBottom = [...drawOrder].reverse().map(({ kind, color }) => ({ kind, color }));

  const swap = (arr: typeof topToBottom, i: number, j: number) => {
    const copy = [...arr];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  };

  const correct: VisualSpec = { type: 'layerOrderList', items: topToBottom };
  const distractors: VisualSpec[] = [
    { type: 'layerOrderList', items: [...topToBottom].reverse() },
    { type: 'layerOrderList', items: swap(topToBottom, 0, 1) },
    { type: 'layerOrderList', items: swap(topToBottom, topToBottom.length - 1, topToBottom.length - 2) },
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('spa_layers'),
    category: 'spatial',
    subType: 'Üst Üste Şekiller',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: 'Şekillerin en ÜSTTEN en ALTA doğru sıralanışı hangi seçenekte doğru verilmiştir?',
    visual: { type: 'overlapLayers', shapes: drawOrder },
    options,
    correctIndex,
    hint: 'Çizgisi hiç kesilmeden tamamen kesintisiz görünen şekil en üsttedir!',
    explanation: `Çizgisi diğer tüm şekillerin üzerinden kesintisiz geçen ${COLOR_NAMES[topToBottom[0].color]} şekil en üsttedir. Kesişim noktalarını takip ederek en alta kadar sıralarız.`,
    parentTip: 'Her iki şeklin kesiştiği küçük noktalara yakından bakıp “hangi renk önde?” diye sorun.',
  };
}
