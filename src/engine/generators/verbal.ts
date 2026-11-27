import type { Difficulty, IconKind, Question, ShapeKind, ShapeSpec, VisualSpec } from '../../types/bilsem';
import { buildShuffledOptions, COLOR_NAMES, makeId, PALETTE, pick, pickMany } from '../rng';

/** 1. Word-Digit, Pattern-Shape (TENTE style) & Nested Shape-Syllable Ciphers */
export function genCipher(difficulty: Difficulty): Question {
  const mode = pick(['wordDigit', 'patternWord', 'nestedShape'] as const);

  if (mode === 'wordDigit') {
    const sets = [
      { words: ['ELA', 'KİL', 'ANA'], ask: 'KALE' },
      { words: ['AN', 'EN', 'EL'], ask: 'ANNE' },
      { words: ['EL', 'AL', 'AT'], ask: 'LALE' },
      { words: ['BURSA', 'ORDU'], ask: 'BURDUR' },
      { words: ['KAL', 'ELA'], ask: 'ELEK' },
    ];
    const chosen = difficulty === 'kolay' ? pick(sets.slice(0, 3)) : pick(sets);
    const allLetters = Array.from(new Set([...chosen.words.join(''), ...chosen.ask]));
    const digits = pickMany(['1', '2', '3', '4', '5', '6', '7', '8', '9'], allLetters.length);
    const map: Record<string, string> = {};
    allLetters.forEach((ch, idx) => {
      map[ch] = digits[idx];
    });
    const encode = (w: string) => w.split('').map((c) => map[c]).join('');
    const ans = encode(chosen.ask);

    // Build plausible digit distractors
    const swap2 = (s: string, i: number, j: number) => {
      const a = s.split('');
      [a[i], a[j]] = [a[j], a[i]];
      return a.join('');
    };
    const rev = ans.split('').reverse().join('');
    const d1 = swap2(ans, 0, ans.length - 1);
    const d2 = swap2(ans, 1, Math.min(2, ans.length - 1));
    const altDigit = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].find((d) => !ans.includes(d)) ?? '0';
    const d3 = ans.slice(0, -1) + altDigit;
    const d4 = altDigit + ans.slice(1);

    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: ans, size: 'lg' },
      [rev, d1, d2, d3, d4].map((t) => ({ type: 'text', text: t, size: 'lg' }))
    );

    return {
      id: makeId('ver_cip_num'),
      category: 'verbal',
      subType: 'Harf-Rakam Şifreleme',
      difficulty,
      gradeMin: 1,
      prompt: `Verilen şifrelere göre “${chosen.ask}” kelimesinin şifresi hangisidir?`,
      visual: {
        type: 'cipherPairs',
        pairs: chosen.words.map((w) => ({ left: w, right: encode(w) })),
        ask: chosen.ask,
      },
      options,
      correctIndex,
      hint: `Her harf tek bir rakamı temsil ediyor. “${chosen.ask[0]}” harfinin hangi rakam olduğunu yukarıdaki kelimelerden bul.`,
      explanation: `Şifre tablosuna göre: ${chosen.ask
        .split('')
        .map((c) => `${c}=${map[c]}`)
        .join(', ')}. Yan yana yazınca ${ans} elde edilir.`,
      parentTip: 'Tekrar eden harflere (örneğin ANNE’deki iki N gibi) bakmak şifreyi çok hızlı çözdürür.',
    };
  }

  if (mode === 'patternWord') {
    // TENTE style: "Hangisi üstteki kelimenin şifresi OLAMAZ?" (1. Sınıf Q16)
    const words = ['TENTE', 'BABA', 'MAMA', 'KAKA', 'DEDE', 'LALE', 'KARA', 'SASA'];
    const targetWord = pick(words.filter((w) => w.length >= 4));
    const letters = targetWord.split('');

    const makeValidStrip = (): ShapeSpec[] => {
      const uniq = Array.from(new Set(letters));
      const shapes = pickMany(['triangle', 'circle', 'diamond', 'hexagon', 'square', 'pentagon', 'star'] as ShapeKind[], uniq.length);
      const cols = pickMany([PALETTE.blue, PALETTE.orange, PALETTE.green, PALETTE.purple, PALETTE.yellow, PALETTE.red], uniq.length);
      const map: Record<string, ShapeSpec> = {};
      uniq.forEach((ch, i) => {
        map[ch] = { kind: shapes[i], color: cols[i] };
      });
      return letters.map((ch) => map[ch]);
    };

    const makeInvalidStrip = (): ShapeSpec[] => {
      const base = makeValidStrip();
      // Break a repeated letter pair!
      const dupIdx = letters.findIndex((ch, i) => letters.indexOf(ch) !== i);
      const idxToBreak = dupIdx >= 0 ? dupIdx : 0;
      const otherShape = (['circle', 'square', 'triangle', 'star'] as ShapeKind[]).find((k) => k !== base[idxToBreak].kind) ?? 'star';
      base[idxToBreak] = { kind: otherShape, color: PALETTE.red };
      return base;
    };

    const { options, correctIndex } = buildShuffledOptions(
      { type: 'shapeStrip', shapes: makeInvalidStrip() },
      [
        { type: 'shapeStrip', shapes: makeValidStrip() },
        { type: 'shapeStrip', shapes: makeValidStrip() },
        { type: 'shapeStrip', shapes: makeValidStrip() },
      ]
    );
    return {
      id: makeId('ver_tente'),
      category: 'verbal',
      subType: 'Kelime Desen Şifresi',
      difficulty,
      gradeMin: 1,
      prompt: `Aşağıdakilerden hangisi “${targetWord}” kelimesinin şifresi OLAMAZ?`,
      visual: { type: 'text', text: targetWord, size: 'lg', color: '#F97316' },
      options,
      correctIndex,
      hint: `“${targetWord}” kelimesinde aynı olan harflerin yerindeki şekiller de mutlaka birebir AYNI olmalıdır!`,
      explanation: `“${targetWord}” kelimesinde tekrar eden harfler aynı şekille gösterilmelidir. Doğru seçenekte aynı harflere karşılık farklı şekiller konulduğu için bu şifre olamaz.`,
      parentTip: 'Önce kelimede hangi sıradaki harflerin aynı olduğunu (örneğin 1. ve 3. harf) parmakla gösterin.',
    };
  }

  // Nested Shape -> Syllable Cipher (1. Hafta Q6 style: outer shape = first letter, inner shape = second letter!)
  const outerShapes = pickMany(['triangle', 'circle', 'hexagon', 'square'] as ShapeKind[], 3);
  const outerCols = pickMany([PALETTE.purple, PALETTE.green, PALETTE.blue, PALETTE.orange], 3);
  const innerShapes = pickMany(['square', 'diamond', 'circle'] as ShapeKind[], 2);
  const innerCols = [PALETTE.blue, PALETTE.red];
  const vowels = ['A', 'E', 'İ'];
  const cons = ['L', 'N'];

  // Outer[0]=A, Outer[1]=E, Outer[2]=İ; Inner[0]=L, Inner[1]=N
  // Given: AL, EL, İN -> Ask: AN (outer[0] + inner[1])
  const makeNested = (oIdx: number, iIdx: number): ShapeSpec => ({
    kind: outerShapes[oIdx],
    color: outerCols[oIdx],
    inner: { kind: innerShapes[iIdx], color: innerCols[iIdx] },
  });

  const correct: VisualSpec = { type: 'shape', shape: makeNested(0, 1) };
  const distractors: VisualSpec[] = [
    { type: 'shape', shape: makeNested(0, 0) },
    { type: 'shape', shape: makeNested(1, 1) },
    { type: 'shape', shape: makeNested(2, 0) },
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, distractors);

  return {
    id: makeId('ver_nest'),
    category: 'verbal',
    subType: 'Şekil-Hece Şifreleme',
    difficulty,
    gradeMin: 2,
    prompt: `Şekiller ile heceler arasındaki kurala göre “${vowels[0]}${cons[1]}” hecesini gösteren şekil hangisidir?`,
    visual: {
      type: 'cipherPairs',
      pairs: [
        { left: makeNested(0, 0), right: `${vowels[0]}${cons[0]}` },
        { left: makeNested(1, 0), right: `${vowels[1]}${cons[0]}` },
        { left: makeNested(2, 1), right: `${vowels[2]}${cons[1]}` },
      ],
      ask: `${vowels[0]}${cons[1]}`,
    },
    options,
    correctIndex,
    hint: `Dıştaki şekil 1. harfi, içteki küçük şekil ise 2. harfi gösteriyor! “${vowels[0]}” dış şeklini ve “${cons[1]}” iç şeklini birleştir.`,
    explanation: `Dış şekiller ilk harfi (${vowels[0]}, ${vowels[1]}, ${vowels[2]}), iç şekiller ikinci harfi (${cons[0]}, ${cons[1]}) temsil ediyor. “${vowels[0]}${cons[1]}” için ilk şeklin dışı ile üçüncü şeklin içi birleşir.`,
    parentTip: '“AL ve EL hecelerinde ortak olan harf hangisi, ortak olan şekil hangisi?” sorusuyla keşfettirin.',
  };
}

/** 2. Concept Analogies (Curated Turkish BİLSEM Bank) */
const ANALOGY_BANK: {
  difficulty: Difficulty;
  a: string;
  b: string;
  c: string;
  ans: string;
  wrong: [string, string, string];
  why: string;
}[] = [
  { difficulty: 'kolay', a: 'Kuş', b: 'Yuva', c: 'Arı', ans: 'Kovan', wrong: ['Bal', 'Çiçek', 'Kanat'], why: 'Kuşun evi yuvadır, arının evi ise kovandır.' },
  { difficulty: 'kolay', a: 'Göz', b: 'Görmek', c: 'Kulak', ans: 'Duymak', wrong: ['Konuşmak', 'Koklamak', 'Tatmak'], why: 'Göz görmeye yarar, kulak duymaya yarar.' },
  { difficulty: 'kolay', a: 'Kalem', b: 'Yazmak', c: 'Makas', ans: 'Kesmek', wrong: ['Kâğıt', 'Boyamak', 'Silmek'], why: 'Kalemle yazı yazılır, makasla kesme yapılır.' },
  { difficulty: 'kolay', a: 'Balık', b: 'Su', c: 'Kuş', ans: 'Gökyüzü', wrong: ['Yuva', 'Tüy', 'Toprak'], why: 'Balık suda yaşar/hareket eder, kuş gökyüzünde uçar.' },
  { difficulty: 'kolay', a: 'Doktor', b: 'Hastane', c: 'Öğretmen', ans: 'Okul', wrong: ['Kitap', 'Tebeşir', 'Öğrenci'], why: 'Doktor hastanede, öğretmen okulda çalışır.' },
  { difficulty: 'kolay', a: 'Ayak', b: 'Ayakkabı', c: 'El', ans: 'Eldiven', wrong: ['Parmak', 'Bilek', 'Çorap'], why: 'Ayağa ayakkabı, ele eldiven giyilir.' },
  { difficulty: 'kolay', a: 'Civciv', b: 'Tavuk', c: 'Kuzu', ans: 'Koyun', wrong: ['Süt', 'Köpek', 'Kedi'], why: 'Civciv büyüyünce tavuk, kuzu büyüyünce koyun olur.' },
  { difficulty: 'orta', a: 'Yaprak', b: 'Ağaç', c: 'Sayfa', ans: 'Kitap', wrong: ['Kalem', 'Okul', 'Yazı'], why: 'Yaprak ağacın parçasıdır, sayfa kitabın parçasıdır.' },
  { difficulty: 'orta', a: 'Sıcak', b: 'Yaz', c: 'Soğuk', ans: 'Kış', wrong: ['Kar', 'Sonbahar', 'Rüzgâr'], why: 'Sıcak yaz mevsimini, soğuk kış mevsimini anlatır.' },
  { difficulty: 'orta', a: 'Fırıncı', b: 'Ekmek', c: 'Arı', ans: 'Bal', wrong: ['Çiçek', 'Kovan', 'Polen'], why: 'Fırıncı ekmek üretir, arı bal üretir.' },
  { difficulty: 'orta', a: 'Ambulans', b: 'Hasta', c: 'Otobüs', ans: 'Yolcu', wrong: ['Durak', 'Otogar', 'Şoför'], why: 'Ambulans hasta taşır, otobüs yolcu taşır.' },
  { difficulty: 'orta', a: 'Tırtıl', b: 'Kelebek', c: 'Tohum', ans: 'Ağaç', wrong: ['Toprak', 'Yaprak', 'Dal'], why: 'Tırtıl dönüşüp kelebek, tohum büyüyüp ağaç olur.' },
  { difficulty: 'orta', a: 'Göl', b: 'Deniz', c: 'Tepe', ans: 'Dağ', wrong: ['Orman', 'Bulut', 'Nehir'], why: 'Göl denizin küçüğüdür, tepe dağın küçüğüdür.' },
  { difficulty: 'zor', a: 'Saat', b: 'Zaman', c: 'Termometre', ans: 'Sıcaklık', wrong: ['Hastane', 'Doktor', 'Cıva'], why: 'Saat zamanı ölçer, termometre sıcaklığı ölçer.' },
  { difficulty: 'zor', a: 'Kuş', b: 'Sürü', c: 'Asker', ans: 'Ordu', wrong: ['Kışla', 'Bayrak', 'Komutan'], why: 'Çok sayıda kuş sürüyü, çok sayıda asker orduyu oluşturur.' },
  { difficulty: 'zor', a: 'Usta', b: 'Çırak', c: 'Öğretmen', ans: 'Öğrenci', wrong: ['Müdür', 'Okul', 'Kitap'], why: 'Usta çırağa iş öğretir, öğretmen öğrenciye ders öğretir.' },
  { difficulty: 'zor', a: 'Pilot', b: 'Uçak', c: 'Kaptan', ans: 'Gemi', wrong: ['Deniz', 'Liman', 'Dümen'], why: 'Pilot uçağı yönetir, kaptan gemiyi yönetir.' },
  { difficulty: 'zor', a: 'Bir', b: 'Tek', c: 'İki', ans: 'Çift', wrong: ['Üç', 'Dört', 'Sayı'], why: '1 tek sayıdır, 2 çift sayıdır.' },
];

export function genVerbalAnalogy(difficulty: Difficulty): Question {
  const pool = ANALOGY_BANK.filter((item) => item.difficulty === difficulty);
  const item = pick(pool.length > 0 ? pool : ANALOGY_BANK);
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: item.ans, size: 'md' },
    item.wrong.map((w) => ({ type: 'text', text: w, size: 'md' }))
  );
  return {
    id: makeId('ver_ana'),
    category: 'verbal',
    subType: 'Kavram İlişkisi',
    difficulty,
    gradeMin: difficulty === 'kolay' ? 1 : 2,
    prompt: 'İlk iki kelime arasındaki ilişkiye göre "?" yerine hangisi gelmelidir?',
    visual: {
      type: 'text',
      text: `${item.a} → ${item.b}`,
      subtext: `${item.c} → ?`,
      size: 'lg',
    },
    options,
    correctIndex,
    hint: `Önce “${item.a}” ile “${item.b}” arasında nasıl bir bağ olduğunu bir cümleyle söyle.`,
    explanation: item.why,
    parentTip: 'Çocuğunuzdan ilişkiyi kendi cümlesiyle kurmasını isteyin (“… ile … yapılır / … içinde yaşar”).',
  };
}

/** 3. Odd-One-Out Classification (Visual Icons & Verbal Words) */
export function genOddOneOut(difficulty: Difficulty): Question {
  const visualGroups: {
    group: IconKind[];
    odd: IconKind;
    reason: string;
    oddName: string;
  }[] = [
    { group: ['cow', 'horse', 'dog'], odd: 'apple', oddName: 'elma', reason: 'İnek, at ve köpek hayvandır; elma ise bir meyvedir.' },
    { group: ['plane', 'helicopter', 'balloon'], odd: 'ship', oddName: 'gemi', reason: 'Uçak, helikopter ve balon hava taşıtıdır; gemi ise deniz taşıtıdır.' },
    { group: ['apple', 'pear', 'orange'], odd: 'car', oddName: 'araba', reason: 'Elma, armut ve portakal meyvedir; araba ise taşıttır.' },
    { group: ['hammer', 'saw', 'pliers'], odd: 'pot', oddName: 'tencere', reason: 'Çekiç, testere ve pense tamir aletidir; tencere mutfak eşyasıdır.' },
    { group: ['pot', 'fork', 'spoon'], odd: 'hammer', oddName: 'çekiç', reason: 'Tencere, çatal ve kaşık mutfakta kullanılır; çekiç tamir aletidir.' },
    { group: ['plane', 'rocket', 'helicopter'], odd: 'car', oddName: 'araba', reason: 'Uçak, roket ve helikopter havada gider; araba karada gider.' },
  ];

  const verbalGroups: { words: [string, string, string]; odd: string; reason: string; diff: Difficulty }[] = [
    { words: ['Elma', 'Armut', 'Muz'], odd: 'Havuç', reason: 'Elma, armut ve muz meyvedir; havuç sebzedir.', diff: 'kolay' },
    { words: ['Kırmızı', 'Mavi', 'Yeşil'], odd: 'Masa', reason: 'Kırmızı, mavi ve yeşil renktir; masa eşyadır.', diff: 'kolay' },
    { words: ['Ocak', 'Mart', 'Mayıs'], odd: 'Pazartesi', reason: 'Ocak, Mart ve Mayıs aylardır; Pazartesi ise haftanın bir günüdür.', diff: 'kolay' },
    { words: ['Gül', 'Papatya', 'Lale'], odd: 'Çam', reason: 'Gül, papatya ve lale çiçektir; çam bir ağaçtır.', diff: 'orta' },
    { words: ['Kare', 'Üçgen', 'Daire'], odd: 'Küp', reason: 'Kare, üçgen ve daire düzlemsel (2 boyutlu) şekildir; küp ise 3 boyutlu cisimdir.', diff: 'orta' },
    { words: ['Doktor', 'Öğretmen', 'Hemşire'], odd: 'Hastane', reason: 'Doktor, öğretmen ve hemşire meslektir; hastane ise bir yerdir.', diff: 'orta' },
    { words: ['Yağmur', 'Kar', 'Dolu'], odd: 'Bulut', reason: 'Yağmur, kar ve dolu yağış türüdür; bulut yağış değildir.', diff: 'zor' },
    { words: ['Pazartesi', 'Salı', 'Çarşamba'], odd: 'Cumartesi', reason: 'Pazartesi, Salı ve Çarşamba hafta içi günleridir; Cumartesi hafta sonu günüdür.', diff: 'zor' },
    { words: ['Altı', 'Sekiz', 'On'], odd: 'Dokuz', reason: 'Altı, sekiz ve on çift sayılardır; dokuz tek sayıdır.', diff: 'zor' },
  ];

  if (difficulty === 'kolay' || pick([true, false])) {
    const g = pick(visualGroups);
    const all4 = pickMany([...g.group, g.odd], 4);
    const iconsWithBadges = all4.map((icon, idx) => ({ icon, badge: idx + 1 }));
    const oddBadge = iconsWithBadges.find((x) => x.icon === g.odd)!.badge;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: String(oddBadge), size: 'lg' },
      [1, 2, 3, 4]
        .filter((n) => n !== oddBadge)
        .map((n) => ({ type: 'text', text: String(n), size: 'lg' }))
    );
    return {
      id: makeId('ver_oddv'),
      category: 'verbal',
      subType: 'Görsel Sınıflandırma',
      difficulty,
      gradeMin: 1,
      prompt: 'Numaralandırılmış görsellerden hangisi bir yönüyle diğerlerinden farklıdır?',
      visual: { type: 'iconGroup', icons: iconsWithBadges },
      options,
      correctIndex,
      hint: 'Üç görsel aynı gruba ait; dışarıda kalan 1 görselin numarasına dikkat et!',
      explanation: `${g.reason} Farklı olan ${g.oddName} görseli ${oddBadge} numara ile gösterilmiştir.`,
      parentTip: 'BİLSEM’de numaraların şık sırasıyla karışık verilmesine dikkat çektirin (görselin üstündeki rakamı seçmeli!).',
    };
  }

  const vPool = verbalGroups.filter((v) => v.diff === difficulty);
  const v = pick(vPool.length > 0 ? vPool : verbalGroups);
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: v.odd, size: 'md' },
    v.words.map((w) => ({ type: 'text', text: w, size: 'md' }))
  );
  return {
    id: makeId('ver_oddw'),
    category: 'verbal',
    subType: 'Sözel Sınıflandırma',
    difficulty,
    gradeMin: 2,
    prompt: 'Aşağıdaki kelimelerden hangisi diğerlerinden farklıdır?',
    visual: { type: 'none' },
    options,
    correctIndex,
    hint: 'Üç kelimenin ortak özelliğini bul; bu özelliğe uymayan kelime cevap olacaktır.',
    explanation: v.reason,
    parentTip: '“Diğer üçünün ortak adı nedir?” sorusunu sorarak üst kavram kurmasını destekleyin.',
  };
}

/** 4. Logic Ordering & Concentric Circles Clues */
export function genLogicOrdering(difficulty: Difficulty): Question {
  const mode = pick(['circles', 'ranking', 'days'] as const);

  if (mode === 'circles') {
    const [outer, mid, inner] = pickMany([PALETTE.red, PALETTE.blue, PALETTE.yellow, PALETTE.green], 3);
    const clues = [
      `${COLOR_NAMES[inner][0].toUpperCase()}${COLOR_NAMES[inner].slice(1)} çember, ${COLOR_NAMES[mid]} çemberin içindedir.`,
      `${COLOR_NAMES[outer][0].toUpperCase()}${COLOR_NAMES[outer].slice(1)} çember, ${COLOR_NAMES[mid]} çemberin dışındadır.`,
    ];
    const correct: VisualSpec = { type: 'concentricCircles', colors: [outer, mid, inner] };
    const distractors: VisualSpec[] = [
      { type: 'concentricCircles', colors: [inner, mid, outer] },
      { type: 'concentricCircles', colors: [mid, outer, inner] },
      { type: 'concentricCircles', colors: [outer, inner, mid] },
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, distractors);
    return {
      id: makeId('ver_circ'),
      category: 'verbal',
      subType: 'İpuçlu Görsel Mantık',
      difficulty,
      gradeMin: 1,
      prompt: 'İpuçlarına göre kesikli çemberler boyandığında nasıl bir görüntü oluşur?',
      visual: { type: 'concentricCircles', colors: null, clues },
      options,
      correctIndex,
      hint: `Ortada ${COLOR_NAMES[mid]} çember var! Biri onun içinde, biri dışında.`,
      explanation: `En içte ${COLOR_NAMES[inner]}, ortada ${COLOR_NAMES[mid]} ve en dışta ${COLOR_NAMES[outer]} çember yer almalıdır.`,
      parentTip: 'İpuçlarını sırayla okuyup elinizle içten dışa doğru sıralayın.',
    };
  }

  if (mode === 'days') {
    const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
    const idx = pick([1, 2, 3, 4]);
    const offset = difficulty === 'kolay' ? 1 : difficulty === 'orta' ? 3 : 2;
    const isYesterdayStyle = difficulty === 'zor';
    if (isYesterdayStyle) {
      // "Dünden önceki gün X ise yarın hangi gündür?" -> X + 3
      const ans = days[(idx + 3) % 7];
      const wrong = days.filter((d) => d !== ans && d !== days[idx]).slice(0, 3);
      const { options, correctIndex } = buildShuffledOptions(
        { type: 'text', text: ans, size: 'md' },
        wrong.map((w) => ({ type: 'text', text: w, size: 'md' }))
      );
      return {
        id: makeId('ver_dayz'),
        category: 'verbal',
        subType: 'Gün-Zaman Mantığı',
        difficulty,
        gradeMin: 3,
        prompt: `Dünden önceki gün ${days[idx]} ise YARIN hangi gündür?`,
        visual: { type: 'none' },
        options,
        correctIndex,
        hint: `Dünden önceki gün ${days[idx]} ise dün ${days[(idx + 1) % 7]}, bugün ${days[(idx + 2) % 7]} olur. Peki yarın?`,
        explanation: `Dünden önceki gün ${days[idx]} → Dün ${days[(idx + 1) % 7]} → Bugün ${days[(idx + 2) % 7]} → Yarın ${ans} olur.`,
        parentTip: 'Adım adım “dün – bugün – yarın” çizgisi çizerek ilerlemek kafa karışıklığını tamamen giderir.',
      };
    }

    const ans = days[(idx + offset) % 7];
    const wrong = days.filter((d) => d !== ans).slice(0, 3);
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: ans, size: 'md' },
      wrong.map((w) => ({ type: 'text', text: w, size: 'md' }))
    );
    return {
      id: makeId('ver_day'),
      category: 'verbal',
      subType: 'Gün Sıralaması',
      difficulty,
      gradeMin: 1,
      prompt: `Bugün ${days[idx]} ise ${offset === 1 ? 'yarın' : `${offset} gün sonra`} hangi gün olur?`,
      visual: { type: 'none' },
      options,
      correctIndex,
      hint: `${days[idx]} gününden başlayarak ${offset} gün ileri say!`,
      explanation: `${days[idx]} gününden ${offset} gün ileri saydığımızda ${ans} gününe ulaşırız.`,
      parentTip: 'Haftanın günlerini sırayla sayarken başlangıç gününü değil, sonraki günden itibaren saymayı hatırlatın.',
    };
  }

  // Ranking puzzle (3 or 4 children)
  const names = pickMany(['Ali', 'Ece', 'Can', 'Mert', 'Elif', 'Deniz', 'Kerem', 'Ada', 'Mira'], 4);
  if (difficulty === 'kolay') {
    const [n1, n2, n3] = names;
    const askShortest = pick([true, false]);
    const ans = askShortest ? n3 : n1;
    const { options, correctIndex } = buildShuffledOptions(
      { type: 'text', text: ans, size: 'md' },
      [
        { type: 'text', text: askShortest ? n1 : n3, size: 'md' },
        { type: 'text', text: n2, size: 'md' },
        { type: 'text', text: 'Üçü eşit', size: 'md' },
      ]
    );
    return {
      id: makeId('ver_rank1'),
      category: 'verbal',
      subType: 'Sıralama Mantığı',
      difficulty,
      gradeMin: 1,
      prompt: `${n1}, ${n2}’den uzundur. ${n2}, ${n3}’den uzundur. En ${askShortest ? 'kısa' : 'uzun'} kimdir?`,
      visual: { type: 'none' },
      options,
      correctIndex,
      hint: 'Üç ismi boy sırasına göre en uzundan en kısaya sırala!',
      explanation: `Boy sırası en uzundan en kısaya: ${n1} > ${n2} > ${n3}. Bu yüzden en ${askShortest ? 'kısa' : 'uzun'} kişi ${ans}’dır.`,
      parentTip: 'İsimleri kağıda uzunluk sırasıyla dizdirmek mantıksal geçişliliği çok net kavratır.',
    };
  }

  // 4-person race / queue ordering
  const [p1, p2, p3, p4] = names;
  const { options, correctIndex } = buildShuffledOptions(
    { type: 'text', text: p2, size: 'md' },
    [p1, p3, p4].map((n) => ({ type: 'text', text: n, size: 'md' }))
  );
  return {
    id: makeId('ver_rank2'),
    category: 'verbal',
    subType: 'Yarış Sıralaması',
    difficulty,
    gradeMin: 2,
    prompt: `Bir koşu yarışında ${p2}, ${p3}’ten önce; ${p3} ise ${p4}’ten önce bitirdi. ${p1} ise ${p2}’den hemen önce bitirdi. Yarışta İKİNCİ kim oldu?`,
    visual: { type: 'none' },
    options,
    correctIndex,
    hint: `En önde bitiren ${p1}, onun hemen arkasında kim var?`,
    explanation: `Bitiş sırası: 1. ${p1}, 2. ${p2}, 3. ${p3}, 4. ${p4}. Buna göre yarışta ikinci olan ${p2}’dir.`,
    parentTip: '1., 2., 3., 4. şeklinde dört çizgi çizip isimleri yerleştirerek çözmesini isteyin.',
  };
}
