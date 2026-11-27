import type { Difficulty, Question, ShapeKind, ShapeSpec, VisualSpec } from '../../types/bilsem';
import { buildShuffledOptions, COLOR_NAMES, makeId, PALETTE, pick, pickMany, randInt } from '../rng';

/** 1. Stroop Color-Word Attention Test (Soru Bankası Dikkat Test 1-3 Q5-8) */
export function genStroop(difficulty: Difficulty): Question {
  const colorEntries = [
    { label: 'MAVİ', hex: PALETTE.blue },
    { label: 'KIRMIZI', hex: PALETTE.red },
    { label: 'YEŞİL', hex: PALETTE.green },
    { label: 'MOR', hex: PALETTE.purple },
    { label: 'SARI', hex: '#EAB308' },
  ];

  if (difficulty === 'kolay') {
    const [wordObj, inkObj] = pickMany(colorEntries, 2);
    const correct: VisualSpec = { type: 'shape', shape: { kind: 'circle', color: inkObj.hex } };
    const distractors: VisualSpec[] = colorEntries
      .filter((c) => c.hex !== inkObj.hex)
      .slice(0, 3)
      .map((c) => ({ type: 'shape', shape: { kind: 'circle', color: c.hex } }));
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('att_str1'),
      category: 'attention',
      subType: 'Renk-Kelime Dikkati',
      difficulty,
      gradeMin: 1,
      prompt: 'Kelimeye değil, YAZILDIĞI RENGE dikkat et! Yukarıdaki kelime hangi renkle yazılmıştır?',
      visual: { type: 'stroopCard', words: [{ text: wordObj.label, color: inkObj.hex }] },
      options,
      correctIndex,
      hint: 'Kelimenin ne yazdığını okuma; sadece harflerin boyandığı renge bak!',
      explanation: `“${wordObj.label}” yazıyor olsa da harflerin boyandığı renk ${inkObj.label.toLowerCase()} rengidir.`,
      parentTip: 'Bu egzersiz (Stroop testi) çocukların dürtü kontrolünü ve seçici dikkatini olağanüstü güçlendirir.',
    };
  }

  // Orta / Zor: "Kaç kelime kendi renginde yazılmıştır?" (3 or 6 words)
  const totalWords = difficulty === 'orta' ? 3 : 6;
  const matchCount = difficulty === 'orta' ? randInt(0, 2) : randInt(1, 4);
  const words: { text: string; color: string }[] = [];
  for (let i = 0; i < totalWords; i++) {
    const wordObj = pick(colorEntries);
    if (i < matchCount) {
      words.push({ text: wordObj.label, color: wordObj.hex });
    } else {
      const otherInk = pick(colorEntries.filter((c) => c.hex !== wordObj.hex));
      words.push({ text: wordObj.label, color: otherInk.hex });
    }
  }
  const shuffledWords = pickMany(words, words.length);
  const candidates = [0, 1, 2, 3, 4, 5, 6].filter((n) => n !== matchCount);
  const distractors: VisualSpec[] = pickMany(candidates, 3).map((n) => ({
    type: 'text',
    text: String(n),
    size: 'lg',
  }));
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(matchCount), size: 'lg' },
    distractors
  );
  return {
    id: makeId('att_str2'),
    category: 'attention',
    subType: 'Stroop Sayma Testi',
    difficulty,
    gradeMin: difficulty === 'orta' ? 2 : 3,
    prompt: 'Kelimelerin rengine dikkat et! Kaç tane kelime KENDİ RENGİNDE yazılmıştır?',
    visual: { type: 'stroopCard', words: shuffledWords },
    options,
    correctIndex,
    hint: 'Her kelimeyi tek tek kontrol et: Örneğin “YEŞİL” yazısı gerçekten yeşil renkle mi yazılmış?',
    explanation: `Her kelimeyi tek tek rengiyle karşılaştırdığımızda toplam ${matchCount} kelimenin kendi renginde yazıldığını görürüz.`,
    parentTip: 'Acele etmeden her kelimenin üzerine parmak koyup “yazısı ne, rengi ne?” diye kontrol ettirin.',
  };
}

/** 2. Scatter Shape Counting OR Orange Symbol Strip Exact Match */
export function genCountOrStrip(difficulty: Difficulty): Question {
  const mode = pick(['count', 'strip'] as const);

  if (mode === 'count') {
    const shapes: ShapeKind[] = ['star', 'triangle', 'circle', 'diamond', 'square'];
    const colors = [PALETTE.yellow, PALETTE.green, PALETTE.red, PALETTE.blue, PALETTE.purple, PALETTE.dark];
    const targetKind = pick(shapes);
    const targetColor = pick(colors);
    const target: ShapeSpec = { kind: targetKind, color: targetColor };

    const targetCount = difficulty === 'kolay' ? randInt(4, 6) : difficulty === 'orta' ? randInt(5, 8) : randInt(7, 10);
    const totalItems = difficulty === 'kolay' ? 12 : difficulty === 'orta' ? 16 : 20;

    // Place on jittered grid slots so shapes NEVER overlap!
    const cols = 6;
    const rows = 4;
    const allSlots: [number, number][] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        allSlots.push([12 + c * 48 + randInt(-4, 4), 8 + r * 30 + randInt(-2, 2)]);
      }
    }
    const chosenSlots = pickMany(allSlots, totalItems);
    const items: { shape: ShapeSpec; x: number; y: number }[] = chosenSlots.map(([x, y], idx) => {
      if (idx < targetCount) {
        return { shape: target, x, y };
      }
      // Distractor: either same shape different color OR different shape same color!
      if (idx % 2 === 0) {
        const otherCol = pick(colors.filter((c) => c !== targetColor));
        return { shape: { kind: targetKind, color: otherCol }, x, y };
      }
      const otherKind = pick(shapes.filter((k) => k !== targetKind));
      return { shape: { kind: otherKind, color: targetColor }, x, y };
    });

    const distractors: VisualSpec[] = [targetCount - 1, targetCount + 1, targetCount + 2]
      .filter((n) => n > 0)
      .map((n) => ({ type: 'text', text: String(n), size: 'lg' }));
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(targetCount), size: 'lg' },
      distractors
    );

    return {
      id: makeId('att_cnt'),
      category: 'attention',
      subType: 'Görsel Tarama ve Sayma',
      difficulty,
      gradeMin: 1,
      prompt: 'Kutunun içindeki şekilleri dikkatlice incele. İstenen şekilden toplam kaç tane vardır?',
      visual: { type: 'scatterCount', target, items },
      options,
      correctIndex,
      hint: 'Hem ŞEKLİN hem de RENGİN aynı olmasına dikkat et! Soldan sağa sırayla say.',
      explanation: `Aynı şekil ve aynı renge (${COLOR_NAMES[targetColor]}) sahip şekilleri soldan sağa dikkatle saydığımızda toplam ${targetCount} tane olduğunu buluruz.`,
      parentTip: 'Karışık alanlarda gözle tarama yaparken “soldan sağa satır satır” sayma tekniğini öğretin.',
    };
  }

  // Orange symbol strip exact match (Soru Bankası Dikkat Q13-16)
  const len = difficulty === 'kolay' ? 5 : difficulty === 'orta' ? 6 : 7;
  const symbolPool: ShapeSpec[] = [
    { kind: 'circle', color: PALETTE.dark },
    { kind: 'square', color: PALETTE.blue },
    { kind: 'triangle', color: PALETTE.green },
    { kind: 'star', color: PALETTE.yellow },
    { kind: 'diamond', color: PALETTE.purple },
    { kind: 'circle', color: PALETTE.red },
  ];
  const baseStrip: ShapeSpec[] = Array.from({ length: len }, () => pick(symbolPool));

  const mutateStrip = (type: number): ShapeSpec[] => {
    const copy = [...baseStrip];
    if (type === 0) {
      // Swap two adjacent different items
      for (let i = 1; i < len - 1; i++) {
        if (JSON.stringify(copy[i]) !== JSON.stringify(copy[i + 1])) {
          [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
          return copy;
        }
      }
    }
    if (type === 1) {
      // Swap first two or last two
      const a = 0;
      const b = len - 1;
      if (JSON.stringify(copy[a]) !== JSON.stringify(copy[b])) {
        [copy[a], copy[b]] = [copy[b], copy[a]];
        return copy;
      }
    }
    const pos = randInt(1, len - 2);
    const diff = symbolPool.find((s) => JSON.stringify(s) !== JSON.stringify(copy[pos]))!;
    copy[pos] = diff;
    return copy;
  };

  const correct: VisualSpec = { type: 'shapeStrip', shapes: baseStrip };
  const distractors: VisualSpec[] = [0, 1, 2, 3].map((t) => ({
    type: 'shapeStrip',
    shapes: mutateStrip(t),
  }));
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('att_strip'),
    category: 'attention',
    subType: 'Dizi Eşleştirme',
    difficulty,
    gradeMin: 1,
    prompt: 'Turuncu kutudaki şekil dizisinin birebir AYNISI hangi seçenekte verilmiştir?',
    visual: { type: 'shapeStrip', shapes: baseStrip, highlightBg: true },
    options,
    correctIndex,
    hint: 'Önce en baştaki ve en sondaki şekilleri kontrol ederek yanlış şıkları hemen ele!',
    explanation: 'Dizideki tüm şekillerin sırası ve renkleri soldan sağa kontrol edildiğinde birebir örtüşen tek seçenek doğru cevaptır.',
    parentTip: 'Hızlı dikkat sorularında önce baş/son kontrolü yapıp sonra ortayı incelemek hata oranını düşürür.',
  };
}

/** 3. Missing Diagonal Stripe Piece (3. Hafta Q12, 3. Sınıf Q1) */
export function genStripeMissing(difficulty: Difficulty): Question {
  const [c1, c2] = pickMany([PALETTE.blue, PALETTE.green, PALETTE.red, PALETTE.orange, PALETTE.purple], 2);
  const angle: 45 | -45 = pick([45, -45]);
  const offset = randInt(0, 14);

  const correct: VisualSpec = {
    type: 'stripeMissing',
    stripes: [c1, c2],
    offset,
    isOption: true,
    angle,
  };
  const distractors: VisualSpec[] = [
    { type: 'stripeMissing', stripes: [c2, c1], offset, isOption: true, angle },
    { type: 'stripeMissing', stripes: [c1, c2], offset, isOption: true, angle: angle === 45 ? -45 : 45 },
    { type: 'stripeMissing', stripes: [c1, c2], offset: (offset + 10) % 36, isOption: true, angle },
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('att_stripe'),
    category: 'attention',
    subType: 'Eksik Parça Tamamlama',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: 'Üstteki şeklin eksik olan "?" parçası aşağıdakilerden hangisidir?',
    visual: { type: 'stripeMissing', stripes: [c1, c2], offset, isOption: false, angle },
    options,
    correctIndex,
    hint: 'Çizgilerin hem eğim yönüne hem de renk sırasına dikkat et; kesik yerlerden çizgiler kopmadan devam etmeli!',
    explanation: `Çizgiler ${COLOR_NAMES[c1]} ve ${COLOR_NAMES[c2]} renklerinde sırayla devam etmektedir. Eksik kareye yerleştirildiğinde çizgilerin kırılmadan birleştiği parça doğru cevaptır.`,
    parentTip: 'Birleşim kenarındaki bir çizgiyi parmakla uzatarak eksik kutuda nereye gittiğini takip ettirin.',
  };
}

/** 4. Interlocking Gears & Side-View Visible Columns (Dişli Çark PDF + 1. Sınıf Q10!) */
export function genGearsOrColumns(difficulty: Difficulty): Question {
  const mode = pick(['gears', 'columns'] as const);

  if (mode === 'gears') {
    const firstDir: 'cw' | 'ccw' = pick(['cw', 'ccw']);
    const opp = (d: 'cw' | 'ccw'): 'cw' | 'ccw' => (d === 'cw' ? 'ccw' : 'cw');
    const d1 = firstDir;
    const d2 = opp(d1);
    const d3 = opp(d2);
    const d4 = opp(d3);

    const colors = [PALETTE.dark, PALETTE.yellow, PALETTE.green, PALETTE.blue];

    // Ask directions of middle two gears (yellow & green) just like Deneme 1 Q28!
    const correct: VisualSpec = { type: 'gears', colors: [colors[1], colors[2]], arrows: [d2, d3] };
    const distractors: VisualSpec[] = [
      { type: 'gears', colors: [colors[1], colors[2]], arrows: [d1, d1] },
      { type: 'gears', colors: [colors[1], colors[2]], arrows: [d2, d2] },
      { type: 'gears', colors: [colors[1], colors[2]], arrows: [d3, d2] },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);

    return {
      id: makeId('att_gear'),
      category: 'attention',
      subType: 'Dişli Çarklar',
      difficulty,
      gradeMin: 2,
      prompt: 'Birbirine bağlı dişli çarklardan siyah çark ok yönünde döndüğünde, sarı ve yeşil çarklar hangi yönde döner?',
      visual: { type: 'gears', colors, arrows: [d1, 'question', 'question', d4] },
      options,
      correctIndex,
      hint: 'Birbirine değen iki dişli çark her zaman TERS yönde döner!',
      explanation: `Birbirine temas eden çarklar ters döner: Siyah ${d1 === 'cw' ? 'sağa' : 'sola'} dönüyorsa, sarı ${d2 === 'cw' ? 'sağa' : 'sola'}, yeşil ise ${d3 === 'cw' ? 'sağa' : 'sola'} döner.`,
      parentTip: 'İki elinizi yumruk yapıp dişli gibi birbirine değdirerek birini çevirdiğinizde diğerinin ters döndüğünü gösterin.',
    };
  }

  // Side-View Visible Columns (1. Sınıf Q10!)
  const count = difficulty === 'kolay' ? 4 : difficulty === 'orta' ? 5 : 6;
  const palette = [PALETTE.red, PALETTE.blue, PALETTE.brown, PALETTE.orange, PALETTE.pink, PALETTE.yellow];
  let heights: number[] = [];
  let visible = 0;

  // Generate heights with interesting visibility (between 2 and count - 1)
  for (let attempt = 0; attempt < 30; attempt++) {
    heights = pickMany([1, 2, 3, 4, 5, 6, 7], count);
    let maxSoFar = 0;
    visible = 0;
    // Observer is on the RIGHT looking LEFT!
    for (let i = heights.length - 1; i >= 0; i--) {
      if (heights[i] > maxSoFar) {
        visible += 1;
        maxSoFar = heights[i];
      }
    }
    if (visible >= 2 && visible <= count - 1) break;
  }

  const columns = heights.map((height, idx) => ({ height, color: palette[idx % palette.length] }));
  const distractors: VisualSpec[] = [1, 2, 3, 4, 5, 6]
    .filter((n) => n !== visible && n <= count)
    .slice(0, 3)
    .map((n) => ({ type: 'text', text: String(n), size: 'lg' }));
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: String(visible), size: 'lg' },
    distractors
  );

  return {
    id: makeId('att_col'),
    category: 'attention',
    subType: 'Perspektif ve Görüş',
    difficulty,
    gradeMin: 1,
    prompt: 'Sütunlara sağ taraftan ok yönünde bakan çocuk toplam kaç tane sütunu görebilir?',
    visual: { type: 'columnsView', columns },
    options,
    correctIndex,
    hint: 'Öndeki uzun bir sütunun arkasında kalan daha kısa sütunlar görünmez! Sağdan sola doğru daha uzun olanları say.',
    explanation: `Sağdan sola doğru bakıldığında, çocuk en öndeki sütunu ve ondan daha yüksek olan arkadaki sütunları görebilir. Kısa sütunlar uzunların arkasında gizlenir. Toplam ${visible} sütun görülür.`,
    parentTip: 'Masanın üzerine farklı boylarda bardak/kalem dizip çocuğun göz hizasından bakmasını sağlayın.',
  };
}
