import type { CellItem, Difficulty, Question, ShapeKind, ShapeSpec, VisualSpec } from '../../types/bilsem';
import { buildShuffledOptions, COLOR_NAMES, makeId, PALETTE, pick, pickMany, randInt } from '../rng';

const BASIC_SHAPES: ShapeKind[] = ['circle', 'square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star'];
const SHAPE_NAMES: Partial<Record<ShapeKind, string>> = {
  circle: 'daire',
  square: 'kare',
  triangle: 'üçgen',
  diamond: 'eşkenar dörtgen',
  pentagon: 'beşgen',
  hexagon: 'altıgen',
  star: 'yıldız',
  arrow: 'ok',
  crescent: 'hilal',
  halfCircle: 'yarım boyalı daire',
};
const CORE_COLORS = [PALETTE.red, PALETTE.blue, PALETTE.green, PALETTE.yellow, PALETTE.orange, PALETTE.purple];

/** 1. Shape & Color Repeating / Growing / Dice Sequence */
export function genShapeSequence(difficulty: Difficulty): Question {
  const colors = pickMany(CORE_COLORS, 4);
  const shapes = pickMany(BASIC_SHAPES, 4);

  if (difficulty === 'kolay') {
    const mode = pick(['ABAB', 'AAB', 'ABC', 'DICE_UP'] as const);
    if (mode === 'DICE_UP') {
      const start = randInt(1, 2);
      const items: CellItem[] = [0, 1, 2, 3].map((i) => ({
        type: 'dice',
        dice: { dots: start + i, color: colors[0] },
      }));
      items.push({ type: 'question' });
      const ans = start + 4;
      const correct: VisualSpec = { type: 'dice', dice: { dots: ans, color: colors[0] } };
      const distractors: VisualSpec[] = [1, 2, 3, 4, 5, 6]
        .filter((d) => d !== ans)
        .slice(0, 3)
        .map((d) => ({ type: 'dice', dice: { dots: d, color: colors[0] } }));
      const { options, correctIndex } = buildShuffledOptions(correct, distractors);
      return {
        id: makeId('pat_dice'),
        category: 'pattern',
        subType: 'Nokta Örüntüsü',
        difficulty,
        gradeMin: 1,
        prompt: 'Örüntüde soru işareti (?) olan yere hangi kart gelmelidir?',
        visual: { type: 'sequence', items },
        options,
        correctIndex,
        hint: 'Her kutudaki nokta sayısını baştan sona sırayla say.',
        explanation: `Nokta sayıları her adımda 1 artıyor (${start}, ${start + 1}, ${start + 2}, ${start + 3}). Bu yüzden sıradaki kartta ${ans} nokta olmalıdır.`,
        parentTip: 'Çocuğunuza nokta sayılarının kaçar kaçar arttığını yüksek sesle saydırın.',
      };
    }

    const sA: ShapeSpec = { kind: shapes[0], color: colors[0] };
    const sB: ShapeSpec = { kind: shapes[1], color: colors[1] };
    const sC: ShapeSpec = { kind: shapes[2], color: colors[2] };
    const sD: ShapeSpec = { kind: shapes[3], color: colors[3] };

    let seq: ShapeSpec[];
    let answer: ShapeSpec;
    let ruleDesc: string;

    if (mode === 'ABAB') {
      seq = [sA, sB, sA, sB, sA];
      answer = sB;
      ruleDesc = `Şekiller birer atlayarak (${COLOR_NAMES[sA.color]} ${SHAPE_NAMES[sA.kind]}, ${COLOR_NAMES[sB.color]} ${SHAPE_NAMES[sB.kind]}) tekrar ediyor.`;
    } else if (mode === 'AAB') {
      seq = [sA, sA, sB, sA, sA];
      answer = sB;
      ruleDesc = `İki tane ${SHAPE_NAMES[sA.kind]}, ardından bir tane ${SHAPE_NAMES[sB.kind]} geliyor.`;
    } else {
      seq = [sA, sB, sC, sA, sB];
      answer = sC;
      ruleDesc = `Üç şekil (${SHAPE_NAMES[sA.kind]} → ${SHAPE_NAMES[sB.kind]} → ${SHAPE_NAMES[sC.kind]}) aynı sırayla tekrar ediyor.`;
    }

    const items: CellItem[] = [...seq.map((s): CellItem => ({ type: 'shape', shape: s })), { type: 'question' }];
    const distractors: VisualSpec[] = [
      { type: 'shape', shape: sA },
      { type: 'shape', shape: sB },
      { type: 'shape', shape: sC },
      { type: 'shape', shape: sD },
      { type: 'shape', shape: { kind: answer.kind, color: colors[3] } },
    ];
    const { options, correctIndex } = buildShuffledOptions({ type: 'shape', shape: answer }, distractors);

    return {
      id: makeId('pat_seq'),
      category: 'pattern',
      subType: 'Şekil Örüntüsü',
      difficulty,
      gradeMin: 1,
      prompt: 'Örüntüde soru işareti (?) olan yere hangi şekil gelmelidir?',
      visual: { type: 'sequence', items },
      options,
      correctIndex,
      hint: 'Şekilleri baştan sona sesli söyleyerek tekrar eden grubu bul.',
      explanation: `${ruleDesc} Bu kurala göre sıradaki şekil ${COLOR_NAMES[answer.color]} ${SHAPE_NAMES[answer.kind]} olmalıdır.`,
      parentTip: 'Örüntüyü ritmik bir şarkı gibi birlikte okuyun: "Kare, üçgen, kare, üçgen..."',
    };
  }

  // Orta / Zor: Dual-attribute or middle-missing or dot-count alternating
  if (difficulty === 'orta') {
    const sA: ShapeSpec = { kind: shapes[0], color: colors[0] };
    const sB: ShapeSpec = { kind: shapes[1], color: colors[1] };
    const sC: ShapeSpec = { kind: shapes[2], color: colors[2] };
    // Missing in the middle!
    const items: CellItem[] = [
      { type: 'shape', shape: sA },
      { type: 'shape', shape: sB },
      { type: 'shape', shape: sC },
      { type: 'shape', shape: sA },
      { type: 'question' },
      { type: 'shape', shape: sC },
    ];
    const distractors: VisualSpec[] = [
      { type: 'shape', shape: sA },
      { type: 'shape', shape: sC },
      { type: 'shape', shape: { kind: shapes[3], color: colors[1] } },
      { type: 'shape', shape: { kind: shapes[1], color: colors[3] } },
    ];
    const { options, correctIndex } = buildShuffledOptions({ type: 'shape', shape: sB }, distractors);
    return {
      id: makeId('pat_mid'),
      category: 'pattern',
      subType: 'Eksik Şekil Örüntüsü',
      difficulty,
      gradeMin: 2,
      prompt: 'Örüntüde soru işareti (?) olan yere hangi şekil gelmelidir?',
      visual: { type: 'sequence', items },
      options,
      correctIndex,
      hint: 'İlk üç şekil bir grup oluşturuyor. Aynı grup ikinci kez nasıl devam etmeli?',
      explanation: `Örüntü 3 şekillik gruplarla tekrar ediyor. ${SHAPE_NAMES[sA.kind]} şeklinden sonra ${COLOR_NAMES[sB.color]} ${SHAPE_NAMES[sB.kind]} gelmelidir.`,
      parentTip: 'Şeklin hem rengine hem de kenar sayısına (örneğin beşgen ile altıgen farkına) dikkat çektirin.',
    };
  }

  // Zor: Dual-rule (shape cycles by 3, color cycles by 2)
  const seqShapes = [shapes[0], shapes[1], shapes[2]];
  const seqColors = [colors[0], colors[1]];
  const seq: ShapeSpec[] = Array.from({ length: 5 }, (_, i) => ({
    kind: seqShapes[i % 3],
    color: seqColors[i % 2],
  }));
  const answer: ShapeSpec = { kind: seqShapes[5 % 3], color: seqColors[5 % 2] };
  const items: CellItem[] = [...seq.map((s): CellItem => ({ type: 'shape', shape: s })), { type: 'question' }];
  const distractors: VisualSpec[] = [
    { type: 'shape', shape: { kind: seqShapes[5 % 3], color: seqColors[0] } },
    { type: 'shape', shape: { kind: seqShapes[0], color: seqColors[5 % 2] } },
    { type: 'shape', shape: { kind: seqShapes[1], color: seqColors[5 % 2] } },
    { type: 'shape', shape: { kind: shapes[3], color: seqColors[5 % 2] } },
  ];
  const { options, correctIndex } = buildShuffledOptions({ type: 'shape', shape: answer }, distractors);
  return {
    id: makeId('pat_dual'),
    category: 'pattern',
    subType: 'Çift Kurallı Örüntü',
    difficulty,
    gradeMin: 3,
    prompt: 'Hem şekil hem de renk kuralına göre "?" yerine hangisi gelmelidir?',
    visual: { type: 'sequence', items },
    options,
    correctIndex,
    hint: 'Şekilleri ayrı, renkleri ayrı takip et! Şekiller 3’lü, renkler 2’li tekrar ediyor.',
    explanation: `Şekiller 3 adımda bir (${SHAPE_NAMES[seqShapes[0]]}, ${SHAPE_NAMES[seqShapes[1]]}, ${SHAPE_NAMES[seqShapes[2]]}) tekrar ediyor; 6. sırada ${SHAPE_NAMES[answer.kind]} olur. Renkler ise bir ${COLOR_NAMES[seqColors[0]]}, bir ${COLOR_NAMES[seqColors[1]]} gidiyor; 6. sırada ${COLOR_NAMES[answer.color]} olur.`,
    parentTip: 'İki özelliği aynı anda takip etmek zordur; önce sadece şekli, sonra sadece rengi bulmasını isteyin.',
  };
}

/** 2. Rotating Arrow / Half-Circle / Corner Dot Sequence */
export function genRotationSequence(difficulty: Difficulty): Question {
  const color = pick([PALETTE.blue, PALETTE.red, PALETTE.purple, PALETTE.orange]);

  if (difficulty === 'kolay') {
    // Dot moving around 4 corners of a square
    const startCorner = randInt(0, 3);
    const dir = pick([1, -1]);
    const corners = [0, 1, 2, 3].map((i) => (((startCorner + i * dir) % 4) + 4) % 4 as 0 | 1 | 2 | 3);
    const ansCorner = (((startCorner + 4 * dir) % 4) + 4) % 4 as 0 | 1 | 2 | 3;
    const items: CellItem[] = [
      ...corners.map((dc): CellItem => ({ type: 'shape', shape: { kind: 'circle', color, dotCorner: dc } })),
      { type: 'question' },
    ];
    const correct: VisualSpec = { type: 'shape', shape: { kind: 'circle', color, dotCorner: ansCorner } };
    const distractors: VisualSpec[] = ([0, 1, 2, 3] as const)
      .filter((c) => c !== ansCorner)
      .map((dc) => ({ type: 'shape', shape: { kind: 'circle', color, dotCorner: dc } }));
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);

    return {
      id: makeId('pat_corner'),
      category: 'pattern',
      subType: 'Köşe Hareketi Örüntüsü',
      difficulty,
      gradeMin: 1,
      prompt: 'Kare içindeki noktanın hareketine göre "?" yerine hangisi gelmelidir?',
      visual: { type: 'sequence', items },
      options,
      correctIndex,
      hint: 'Nokta her adımda karenin bir sonraki köşesine geçiyor.',
      explanation: `Nokta her kutuda ${dir === 1 ? 'saat yönünde' : 'saat yönünün tersinde'} bir köşe ilerliyor. 4 adım sonunda tekrar başlangıç köşesine döner.`,
      parentTip: 'Parmağınızla noktanın izlediği yolu köşeden köşeye takip ettirin.',
    };
  }

  const kind: ShapeKind = difficulty === 'orta' ? pick(['arrow', 'halfCircle']) : pick(['arrow', 'crescent', 'halfCircle']);
  const stepDeg = difficulty === 'zor' && kind === 'arrow' ? pick([45, 90]) : 90;
  const dir = pick([1, -1]);
  const startDeg = pick([0, 90, 180, 270]);
  const angles = [0, 1, 2, 3].map((i) => (((startDeg + i * dir * stepDeg) % 360) + 360) % 360);
  const ansDeg = (((startDeg + 4 * dir * stepDeg) % 360) + 360) % 360;

  const missingIdx = difficulty === 'zor' ? 3 : 4;
  const displayAngles = [0, 1, 2, 3, 4].map((i) => (((startDeg + i * dir * stepDeg) % 360) + 360) % 360);
  const targetDeg = displayAngles[missingIdx];

  const items: CellItem[] = displayAngles.map((rot, idx) =>
    idx === missingIdx ? { type: 'question' } : { type: 'shape', shape: { kind, color, rotation: rot } }
  );

  const candidateRots =
    stepDeg === 45
      ? [0, 45, 90, 135, 180, 225, 270, 315].filter((r) => r !== targetDeg)
      : [0, 90, 180, 270].filter((r) => r !== targetDeg);

  const correct: VisualSpec = { type: 'shape', shape: { kind, color, rotation: targetDeg } };
  const distractors: VisualSpec[] = pickMany(candidateRots, 3).map((r) => ({
    type: 'shape',
    shape: { kind, color, rotation: r },
  }));

  const { options, correctIndex } = buildShuffledOptions(correct, distractors);
  void angles;
  void ansDeg;

  return {
    id: makeId('pat_rotseq'),
    category: 'pattern',
    subType: 'Dönme Örüntüsü',
    difficulty,
    gradeMin: difficulty === 'orta' ? 2 : 3,
    prompt: 'Şeklin dönme kuralına göre "?" yerine hangisi gelmelidir?',
    visual: { type: 'sequence', items },
    options,
    correctIndex,
    hint: `Şeklin ${dir === 1 ? 'saat yönünde (sağa doğru)' : 'saat yönünün tersinde (sola doğru)'} nasıl döndüğüne dikkat et.`,
    explanation: `Şekil her adımda ${dir === 1 ? 'saat yönünde' : 'saat yönünün tersinde'} ${stepDeg}° dönüyor. Bu kurala göre boş yere doğru açıdaki şekil gelmelidir.`,
    parentTip: 'Kalem veya elini ok gibi kullanarak adım adım çevirmesi dönme mantığını somutlaştırır.',
  };
}

/** 3. 3x3 Visual Matrix (Latin square, Size progression, Line superposition, Dice sum) */
export function genVisualMatrix(difficulty: Difficulty): Question {
  const colors = pickMany(CORE_COLORS, 3);
  const shapes = pickMany(BASIC_SHAPES, 3);

  if (difficulty === 'kolay') {
    const mode = pick(['latin', 'size'] as const);
    if (mode === 'size') {
      const sizes: ('sm' | 'md' | 'lg')[] = ['sm', 'md', 'lg'];
      const cells: CellItem[] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (r === 2 && c === 2) {
            cells.push({ type: 'question' });
          } else {
            cells.push({ type: 'shape', shape: { kind: shapes[r], color: colors[r], size: sizes[c] } });
          }
        }
      }
      const correct: VisualSpec = { type: 'shape', shape: { kind: shapes[2], color: colors[2], size: 'lg' } };
      const distractors: VisualSpec[] = [
        { type: 'shape', shape: { kind: shapes[2], color: colors[2], size: 'sm' } },
        { type: 'shape', shape: { kind: shapes[2], color: colors[2], size: 'md' } },
        { type: 'shape', shape: { kind: shapes[0], color: colors[2], size: 'lg' } },
      ];
      const { options, correctIndex } = buildShuffledOptions(correct, distractors);
      return {
        id: makeId('mat_size'),
        category: 'pattern',
        subType: '3×3 Boyut Matrisi',
        difficulty,
        gradeMin: 1,
        prompt: 'Tablodaki satır ve sütun kuralına göre "?" yerine hangisi gelmelidir?',
        visual: { type: 'matrix', rows: 3, cols: 3, cells },
        options,
        correctIndex,
        hint: 'Her satırda şekiller soldan sağa doğru nasıl değişiyor? Küçük → Orta → ?',
        explanation: `Her satırda aynı şekil soldan sağa doğru büyüyor (küçük, orta, büyük). 3. satırda ${COLOR_NAMES[colors[2]]} ${SHAPE_NAMES[shapes[2]]} olduğu için en sağda onun BÜYÜK hali olmalıdır.`,
        parentTip: 'Satırlardaki şekilleri tek tek karşılaştırarak boyut farkını fark etmesini sağlayın.',
      };
    }

    // Latin square: each row & col has each shape+color once
    const perm = [
      [0, 1, 2],
      [1, 2, 0],
      [2, 0, 1],
    ];
    const items = [0, 1, 2].map((i): ShapeSpec => ({ kind: shapes[i], color: colors[i] }));
    const cells: CellItem[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cells.push(r === 2 && c === 2 ? { type: 'question' } : { type: 'shape', shape: items[perm[r][c]] });
      }
    }
    const ans = items[perm[2][2]];
    const distractors: VisualSpec[] = [
      { type: 'shape', shape: items[0] },
      { type: 'shape', shape: items[2] },
      { type: 'shape', shape: { kind: shapes[1], color: colors[0] } },
    ];
    const { options, correctIndex } = buildShuffledOptions({ type: 'shape', shape: ans }, distractors);
    return {
      id: makeId('mat_latin'),
      category: 'pattern',
      subType: '3×3 Şekil Matrisi',
      difficulty,
      gradeMin: 1,
      prompt: 'Tabloda her satır ve sütunda farklı şekiller vardır. "?" yerine hangisi gelmelidir?',
      visual: { type: 'matrix', rows: 3, cols: 3, cells },
      options,
      correctIndex,
      hint: 'En alt satırda hangi iki şekil var? Eksik olan üçüncü şekli bul.',
      explanation: `Her satırda ve sütunda üç şekilden birer tane bulunuyor. Son satırda eksik olan şekil ${COLOR_NAMES[ans.color]} ${SHAPE_NAMES[ans.kind]} olmalıdır.`,
      parentTip: 'Hem son satıra hem de son sütuna bakarak cevabını iki kez kontrol ettirin.',
    };
  }

  if (difficulty === 'orta') {
    // Line superposition OR count × shape matrix
    const mode = pick(['lines', 'count'] as const);
    if (mode === 'lines') {
      const col = pick([PALETTE.blue, PALETTE.purple, PALETTE.teal]);
      const rowsData: [ShapeKind, ShapeKind, ShapeKind][] = [
        ['lineV', 'lineH', 'linePlus'],
        ['lineDiag1', 'lineDiag2', 'lineX'],
        ['lineV', 'lineDiag1', 'lineT1'],
      ];
      const cells: CellItem[] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          cells.push(
            r === 2 && c === 2 ? { type: 'question' } : { type: 'shape', shape: { kind: rowsData[r][c], color: col } }
          );
        }
      }
      const correct: VisualSpec = { type: 'shape', shape: { kind: 'lineT1', color: col } };
      const distractors: VisualSpec[] = [
        { type: 'shape', shape: { kind: 'lineT2', color: col } },
        { type: 'shape', shape: { kind: 'lineX', color: col } },
        { type: 'shape', shape: { kind: 'linePlus', color: col } },
      ];
      const { options, correctIndex } = buildShuffledOptions(correct, distractors);
      return {
        id: makeId('mat_lines'),
        category: 'pattern',
        subType: 'Çizgi Birleştirme Matrisi',
        difficulty,
        gradeMin: 2,
        prompt: 'İlk iki kutudaki çizgiler birleşince üçüncü kutuyu oluşturuyor. "?" yerine hangisi gelmelidir?',
        visual: { type: 'matrix', rows: 3, cols: 3, cells },
        options,
        correctIndex,
        hint: '3. satırdaki ilk iki çizgiyi üst üste koyduğunda nasıl bir şekil oluşur?',
        explanation: '1. satırda dikey ve yatay çizgi birleşip (+) oluşturmuş. 2. satırda iki çapraz çizgi (×) olmuş. 3. satırda dikey çizgi ile sağa yatık çizgi birleşmelidir.',
        parentTip: 'İki kalemi üst üste koyarak çocuğun 3. satırdaki birleşimi elleriyle denemesini sağlayabilirsiniz.',
      };
    }

    // Count x Shape matrix (row 0 = 1, row 1 = 2, row 2 = 3)
    const cells: CellItem[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cells.push(
          r === 2 && c === 2
            ? { type: 'question' }
            : { type: 'shape', shape: { kind: shapes[c], color: colors[c], count: r + 1 } }
        );
      }
    }
    const correct: VisualSpec = { type: 'shape', shape: { kind: shapes[2], color: colors[2], count: 3 } };
    const distractors: VisualSpec[] = [
      { type: 'shape', shape: { kind: shapes[2], color: colors[2], count: 2 } },
      { type: 'shape', shape: { kind: shapes[0], color: colors[0], count: 3 } },
      { type: 'shape', shape: { kind: shapes[1], color: colors[1], count: 3 } },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('mat_cnt'),
      category: 'pattern',
      subType: 'Sayı-Şekil Matrisi',
      difficulty,
      gradeMin: 2,
      prompt: 'Tablodaki satır ve sütun kuralına göre "?" yerine hangisi gelmelidir?',
      visual: { type: 'matrix', rows: 3, cols: 3, cells },
      options,
      correctIndex,
      hint: 'Yukarıdan aşağıya doğru şekillerin sayısı nasıl değişiyor?',
      explanation: `Her sütunda aynı şekil bulunuyor ve satır indikçe sayısı artıyor (1, 2, 3). 3. sütun ve 3. satırda 3 tane ${COLOR_NAMES[colors[2]]} ${SHAPE_NAMES[shapes[2]]} olmalıdır.`,
      parentTip: 'Sütunların şekli, satırların ise adedi belirlediğini keşfetmesine yardımcı olun.',
    };
  }

  // Zor: Dual-property Latin square (shape AND color independently Latin!)
  const shapePerm = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
  ];
  const colorPerm = [
    [0, 1, 2],
    [2, 0, 1],
    [1, 2, 0],
  ];
  const cells: CellItem[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      cells.push(
        r === 2 && c === 2
          ? { type: 'question' }
          : { type: 'shape', shape: { kind: shapes[shapePerm[r][c]], color: colors[colorPerm[r][c]] } }
      );
    }
  }
  const ansShape = shapes[shapePerm[2][2]];
  const ansColor = colors[colorPerm[2][2]];
  const correct: VisualSpec = { type: 'shape', shape: { kind: ansShape, color: ansColor } };
  const distractors: VisualSpec[] = [
    { type: 'shape', shape: { kind: ansShape, color: colors[1] } },
    { type: 'shape', shape: { kind: shapes[0], color: ansColor } },
    { type: 'shape', shape: { kind: shapes[2], color: colors[2] } },
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);
  return {
    id: makeId('mat_hard'),
    category: 'pattern',
    subType: 'Çift Özellikli Matris',
    difficulty,
    gradeMin: 3,
    prompt: 'Her satır ve sütunda tüm şekiller ve tüm renkler birer kez bulunuyor. "?" yerine hangisi gelmelidir?',
    visual: { type: 'matrix', rows: 3, cols: 3, cells },
    options,
    correctIndex,
    hint: 'Önce son satırda hangi şeklin eksik olduğunu, sonra hangi rengin eksik olduğunu ayrı ayrı bul.',
    explanation: `Son satırda eksik şekil ${SHAPE_NAMES[ansShape]}, eksik renk ise ${COLOR_NAMES[ansColor]}. İkisini birleştirince ${COLOR_NAMES[ansColor]} ${SHAPE_NAMES[ansShape]} elde edilir.`,
    parentTip: 'Zor matrislerde şekil ve rengi ayrı ayrı kontrol etme stratejisini pekiştirin.',
  };
}

/** 4. Rotating 5-Square Star-Cross Sequence (2. Hafta Q2, Deneme 1 Q12, 3. Sınıf) */
export function genStarCrossRotation(difficulty: Difficulty): Question {
  const [center, c0, c1, c2, c3] = pickMany(
    [PALETTE.yellow, PALETTE.blue, PALETTE.purple, PALETTE.orange, PALETTE.green, PALETTE.red],
    5
  );
  const cw = pick([true, false]);
  const rotate = (arr: [string, string, string, string]): [string, string, string, string] =>
    cw ? [arr[3], arr[0], arr[1], arr[2]] : [arr[1], arr[2], arr[3], arr[0]];

  const s0: [string, string, string, string] = [c0, c1, c2, c3];
  const s1 = rotate(s0);
  const s2 = rotate(s1);
  const s3 = rotate(s2);

  const steps =
    difficulty === 'kolay'
      ? [
          { center, corners: s0 },
          { center, corners: s1 },
          { center, corners: s2 },
        ]
      : [
          { center, corners: s0 },
          { center, corners: s1 },
          { center, corners: s2 },
        ];

  const correct: VisualSpec = { type: 'starCross', center, corners: s3 };
  const distractors: VisualSpec[] = [
    { type: 'starCross', center, corners: s0 },
    { type: 'starCross', center, corners: s1 },
    { type: 'starCross', center: c0, corners: [center, s3[1], s3[2], s3[3]] },
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('pat_star'),
    category: 'pattern',
    subType: 'Dönen Köşe Renkleri',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: 'Şekiller belirli bir kurala göre dönmektedir. "?" yerine hangisi gelmelidir?',
    visual: { type: 'starCrossSequence', steps, showQuestion: true },
    options,
    correctIndex,
    hint: `Ortadaki ${COLOR_NAMES[center]} kare hep sabit! Sadece tek bir köşedeki rengi (örneğin ${COLOR_NAMES[c0]}) takip et.`,
    explanation: `Ortadaki kare sabit kalırken, köşelerdeki 4 renk her adımda ${cw ? 'saat yönünde (sağa doğru)' : 'saat yönünün tersinde (sola doğru)'} bir köşe kayıyor.`,
    parentTip: 'Dört rengi birden değil, sadece bir rengi seçip nereye gittiğini takip etmek bu soruları çok kolaylaştırır.',
  };
}

/** 5. Visual Analogy: A -> B ise C -> ? (Color swap / Striped Grid Swap) */
export function genVisualAnalogy(difficulty: Difficulty): Question {
  const [c1, c2, c3, c4] = pickMany(CORE_COLORS, 4);

  if (difficulty === 'kolay') {
    // Nested shape swap: outer <-> inner color swap (like 1. Sınıf Q5 / Q11)
    const [sh1, sh2] = pickMany(['hexagon', 'diamond', 'circle', 'square', 'triangle'] as ShapeKind[], 2);
    const a: VisualSpec = { type: 'shape', shape: { kind: sh1, color: c1, inner: { kind: 'circle', color: c2 } } };
    const b: VisualSpec = { type: 'shape', shape: { kind: sh1, color: c2, inner: { kind: 'circle', color: c1 } } };
    const c: VisualSpec = { type: 'shape', shape: { kind: sh2, color: c3, inner: { kind: 'square', color: c4 } } };
    const ans: VisualSpec = { type: 'shape', shape: { kind: sh2, color: c4, inner: { kind: 'square', color: c3 } } };

    const distractors: VisualSpec[] = [
      c,
      { type: 'shape', shape: { kind: sh1, color: c4, inner: { kind: 'square', color: c3 } } },
      { type: 'shape', shape: { kind: sh2, color: c4, inner: { kind: 'circle', color: c3 } } },
    ];
    const { options, correctIndex } = buildShuffledOptions(ans, distractors);
    return {
      id: makeId('pat_ana_col'),
      category: 'pattern',
      subType: 'Renk Değişimi Analojisi',
      difficulty,
      gradeMin: 1,
      prompt: 'İlk iki şekil arasındaki ilişkiye göre "?" yerine hangisi gelmelidir?',
      visual: { type: 'analogy', a, b, c },
      options,
      correctIndex,
      hint: 'İlk şeklin dış rengi ile iç rengine bak: ok işaretinden sonra renkler ne yapmış?',
      explanation: `İlk çiftte dış şeklin rengi (${COLOR_NAMES[c1]}) ile iç şeklin rengi (${COLOR_NAMES[c2]}) yer değiştirmiş. Aynı kuralı uygulayınca dışta ${COLOR_NAMES[c4]}, içte ${COLOR_NAMES[c3]} olur.`,
      parentTip: 'Analojilerde "önce ne değişmiş, ne aynı kalmış?" sorusunu sormak harika bir alışkanlıktır.',
    };
  }

  // Orta / Zor: Striped checker grid analogy (2. Sınıf Q2 style!)
  const a: VisualSpec = {
    type: 'stripedGrid',
    size: 2,
    cells: [
      { color: c1, stripes: 'none' },
      { color: c2, stripes: 'v' },
      { color: c2, stripes: 'v' },
      { color: c1, stripes: 'none' },
    ],
  };
  const b: VisualSpec = {
    type: 'stripedGrid',
    size: 2,
    cells: [
      { color: c1, stripes: 'h' },
      { color: c2, stripes: 'none' },
      { color: c2, stripes: 'none' },
      { color: c1, stripes: 'h' },
    ],
  };
  const c: VisualSpec = {
    type: 'stripedGrid',
    size: 3,
    cells: [
      { color: c2, stripes: 'v' },
      { color: c1, stripes: 'none' },
      { color: c2, stripes: 'v' },
      { color: c1, stripes: 'none' },
      { color: c2, stripes: 'v' },
      { color: c1, stripes: 'none' },
      { color: c2, stripes: 'v' },
      { color: c1, stripes: 'none' },
      { color: c2, stripes: 'v' },
    ],
  };
  const ans: VisualSpec = {
    type: 'stripedGrid',
    size: 3,
    cells: [
      { color: c2, stripes: 'none' },
      { color: c1, stripes: 'h' },
      { color: c2, stripes: 'none' },
      { color: c1, stripes: 'h' },
      { color: c2, stripes: 'none' },
      { color: c1, stripes: 'h' },
      { color: c2, stripes: 'none' },
      { color: c1, stripes: 'h' },
      { color: c2, stripes: 'none' },
    ],
  };
  const distractors: VisualSpec[] = [
    {
      type: 'stripedGrid',
      size: 3,
      cells: ans.cells.map((cell) => ({ ...cell, stripes: 'none' })),
    },
    {
      type: 'stripedGrid',
      size: 3,
      cells: ans.cells.map((cell) => ({
        color: cell.color,
        stripes: cell.color === c1 ? 'v' : 'none',
      })),
    },
    {
      type: 'stripedGrid',
      size: 3,
      cells: ans.cells.map((cell) => ({
        color: cell.color === c1 ? c2 : c1,
        stripes: cell.stripes,
      })),
    },
  ];
  const { options, correctIndex } = buildShuffledOptions(ans, distractors);

  return {
    id: makeId('pat_ana_grid'),
    category: 'pattern',
    subType: 'Desen Dönüşümü Analojisi',
    difficulty,
    gradeMin: 2,
    prompt: 'Şekiller arasındaki ilişkiye göre "?" yerine hangi şekil gelmelidir?',
    visual: { type: 'analogy', a, b, c },
    options,
    correctIndex,
    hint: `Dikey çizgili ${COLOR_NAMES[c2]} kareler düz olmuş; düz ${COLOR_NAMES[c1]} karelere ise yatay çizgiler gelmiş!`,
    explanation: `İlk dönüşümde ${COLOR_NAMES[c2]} karelerdeki dikey çizgiler silinmiş, ${COLOR_NAMES[c1]} karelerin içine yatay çizgiler eklenmiştir. 3×3 tabloda da aynısı olur.`,
    parentTip: 'Çizgilerin yönüne (dikey mi yatay mı) ve hangi renge geçtiğine dikkat etmesini sağlayın.',
  };
}
