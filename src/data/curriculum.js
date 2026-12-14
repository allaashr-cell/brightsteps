// Grade 1 Learning Hub — Pakistan Curriculum 2026
// Content model:
//   subject -> lessons[] -> { id, type, cards[] }
//   card vocab : { face, sub, emoji, speak, lang }
//   card math  : { face, answer, emoji, speak }
// Quizzes are auto-generated from each lesson's cards (see quiz.js).

export const SUBJECTS = [
  {
    id: 'english',
    name: 'English',
    nameAr: 'الإنجليزية',
    abbr: 'ABC',
    emoji: '🦉',
    color: '#3B9EEA',
    color2: '#5FB8F5',
    desc: 'Letters, phonics & words',
  },
  {
    id: 'math',
    name: 'Mathematics',
    nameAr: 'الرياضيات',
    abbr: '123',
    emoji: '🤖',
    color: '#2FB85C',
    color2: '#5BD884',
    desc: 'Numbers, adding & shapes',
  },
  {
    id: 'social',
    name: 'Social Studies',
    nameAr: 'الدراسات الاجتماعية',
    abbr: '🌍',
    emoji: '🧭',
    color: '#F2922E',
    color2: '#F9B25C',
    desc: 'Family, community & world',
  },
  {
    id: 'arabic',
    name: 'Arabic',
    nameAr: 'اللغة العربية',
    abbr: 'أبجد',
    emoji: '🕌',
    color: '#9B5DE5',
    color2: '#B884F0',
    desc: 'Letters, harakat & words',
  },
  {
    id: 'islam',
    name: 'Islamic Studies',
    nameAr: 'التربية الإسلامية',
    abbr: 'قرآن',
    emoji: '🕋',
    color: '#0E9480',
    color2: '#43C4A8',
    desc: 'Quran, wudu & cleanliness',
  },
]

// ── English ──
const ALPHABET = [
  ['A', 'Apple', '🍎'], ['B', 'Ball', '⚽'], ['C', 'Cat', '🐱'], ['D', 'Dog', '🐶'],
  ['E', 'Egg', '🥚'], ['F', 'Fish', '🐟'], ['G', 'Goat', '🐐'], ['H', 'Hat', '🎩'],
  ['I', 'Igloo', '🏠'], ['J', 'Jug', '🫙'], ['K', 'Kite', '🪁'], ['L', 'Lion', '🦁'],
  ['M', 'Moon', '🌙'], ['N', 'Nest', '🪺'], ['O', 'Orange', '🍊'], ['P', 'Parrot', '🦜'],
  ['Q', 'Queen', '👑'], ['R', 'Rabbit', '🐰'], ['S', 'Sun', '☀️'], ['T', 'Tree', '🌳'],
  ['U', 'Umbrella', '☂️'], ['V', 'Van', '🚐'], ['W', 'Watch', '⌚'], ['X', 'Box', '📦'],
  ['Y', 'Yak', '🐂'], ['Z', 'Zebra', '🦓'],
]

const PHONICS = [
  ['a', 'a-a-apple', '🍎'], ['e', 'e-e-egg', '🥚'], ['i', 'i-i-ink', '🖋️'],
  ['o', 'o-o-octopus', '🐙'], ['u', 'u-u-umbrella', '☂️'],
  ['sh', 'sh sheep', '🐑'], ['ch', 'ch chair', '🪑'], ['th', 'th thumb', '👍'],
]

const SIGHT_WORDS = [
  ['the', '👉'], ['and', '➕'], ['is', '✅'], ['you', '🧒'], ['it', '👆'],
  ['to', '➡️'], ['we', '👫'], ['can', '💪'], ['see', '👀'], ['go', '🏃'],
  ['my', '🙋'], ['like', '❤️'],
]

const SENTENCES = [
  ['I can run.', '🏃'], ['The cat is big.', '🐱'], ['I see a dog.', '🐶'],
  ['We go to school.', '🏫'], ['The sun is hot.', '☀️'], ['I like apples.', '🍎'],
]

const DAILY_WORDS = [
  ['Mother', 'أم', '👩'], ['Father', 'أب', '👨'], ['Water', 'ماء', '💧'],
  ['Food', 'طعام', '🍲'], ['Home', 'منزل', '🏡'], ['School', 'مدرسة', '🏫'],
  ['Friend', 'صديق', '🧑‍🤝‍🧑'], ['Book', 'كتاب', '📖'],
]

const COLORS = [
  ['Red', 'أحمر', '🔴'], ['Blue', 'أزرق', '🔵'], ['Green', 'أخضر', '🟢'],
  ['Yellow', 'أصفر', '🟡'], ['Orange', 'برتقالي', '🟠'], ['Purple', 'بنفسجي', '🟣'],
  ['Black', 'أسود', '⚫'], ['White', 'أبيض', '⚪'], ['Pink', 'وردي', '🩷'],
  ['Brown', 'بني', '🟤'],
]

const DAYS = [
  ['Sunday', 'الأحد', '☀️'], ['Monday', 'الاثنين', '🌙'], ['Tuesday', 'الثلاثاء', '🌤️'],
  ['Wednesday', 'الأربعاء', '🌥️'], ['Thursday', 'الخميس', '⛅'], ['Friday', 'الجمعة', '🕌'],
  ['Saturday', 'السبت', '🎉'],
]

// ── Math ──
const NUMBERS = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1
  const dot = '🔵'
  return {
    face: String(n),
    sub: numWord(n),
    emoji: dot.repeat(Math.min(n, 10)) + (n > 10 ? ' +' + (n - 10) : ''),
    speak: numWord(n),
  }
})

function numWord(n) {
  const w = ['zero','one','two','three','four','five','six','seven','eight','nine','ten',
    'eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty']
  return w[n] || String(n)
}

function mathCards(op, count, max) {
  const cards = []
  const seen = new Set()
  let guard = 0
  while (cards.length < count && guard < 400) {
    guard++
    let a = 1 + Math.floor(Math.random() * max)
    let b = 1 + Math.floor(Math.random() * max)
    if (op === '-') { if (b > a) [a, b] = [b, a] }
    const key = `${a}${op}${b}`
    if (seen.has(key)) continue
    seen.add(key)
    const answer = op === '+' ? a + b : a - b
    cards.push({
      face: `${a} ${op} ${b}`,
      answer,
      sub: `= ${answer}`,
      emoji: op === '+'
        ? '🍎'.repeat(a) + ' + ' + '🍏'.repeat(b)
        : '🍪'.repeat(a) + ' − ' + '🚫'.repeat(b),
      speak: `${a} ${op === '+' ? 'plus' : 'minus'} ${b} equals ${answer}`,
    })
  }
  return cards
}

function timesTable(table) {
  const cards = []
  for (let i = 1; i <= 10; i++) {
    const answer = table * i
    cards.push({
      face: `${table} × ${i}`,
      answer,
      sub: `= ${answer}`,
      emoji: ('🟡'.repeat(Math.min(i, 10)) + ' ').repeat(Math.min(table, 4)).trim(),
      speak: `${table} times ${i} equals ${answer}`,
    })
  }
  return cards
}

const SHAPES = [
  ['Circle', 'دائرة', '⭕'], ['Square', 'مربع', '🟦'], ['Triangle', 'مثلث', '🔺'],
  ['Rectangle', 'مستطيل', '▭'], ['Star', 'نجمة', '⭐'], ['Heart', 'قلب', '❤️'],
  ['Diamond', 'معين', '🔷'], ['Oval', 'بيضاوي', '🥚'],
]

const COMPARE = [
  ['5 > 3', 'five is greater', '⬆️'], ['2 < 7', 'two is smaller', '⬇️'],
  ['4 = 4', 'four equals four', '🟰'], ['9 > 6', 'nine is greater', '⬆️'],
  ['1 < 8', 'one is smaller', '⬇️'], ['3 = 3', 'three equals three', '🟰'],
]

// ── Social Studies ──
const FAMILY = [
  ['Mother', 'الأم', '👩'], ['Father', 'الأب', '👨'], ['Sister', 'الأخت', '👧'],
  ['Brother', 'الأخ', '👦'], ['Grandma', 'الجدة', '👵'], ['Grandpa', 'الجد', '👴'],
  ['Baby', 'الطفل', '👶'], ['Family', 'العائلة', '👨‍👩‍👧‍👦'],
]
const SCHOOL = [
  ['Teacher', 'المعلم', '👩‍🏫'], ['Pencil', 'القلم', '✏️'], ['Book', 'الكتاب', '📚'],
  ['Bag', 'الحقيبة', '🎒'], ['Class', 'الفصل', '🏫'], ['Board', 'السبورة', '📋'],
]
const COMMUNITY = [
  ['Hospital', 'المستشفى', '🏥'], ['Market', 'السوق', '🛒'], ['Mosque', 'المسجد', '🕌'],
  ['Park', 'الحديقة', '🌳'], ['Police', 'الشرطة', '👮'], ['Neighbor', 'الجار', '🏘️'],
]
const TRANSPORT = [
  ['Car', 'السيارة', '🚗'], ['Bus', 'الحافلة', '🚌'], ['Train', 'القطار', '🚆'],
  ['Plane', 'الطائرة', '✈️'], ['Boat', 'القارب', '⛵'], ['Bike', 'الدراجة', '🚲'],
]
const JOBS = [
  ['Doctor', 'الطبيب', '👨‍⚕️'], ['Farmer', 'المزارع', '👨‍🌾'], ['Cook', 'الطباخ', '👨‍🍳'],
  ['Pilot', 'الطيار', '👨‍✈️'], ['Teacher', 'المعلم', '👩‍🏫'], ['Police', 'الشرطي', '👮'],
]
const ENVIRONMENT = [
  ['Tree', 'الشجرة', '🌳'], ['Water', 'الماء', '💧'], ['Sun', 'الشمس', '☀️'],
  ['Recycle', 'إعادة تدوير', '♻️'], ['Clean', 'نظيف', '🧹'], ['Earth', 'الأرض', '🌍'],
]

// ── Arabic ──
const ARABIC_LETTERS = [
  ['أ', 'أسد', '🦁'], ['ب', 'بطة', '🦆'], ['ت', 'تفاحة', '🍎'], ['ث', 'ثعلب', '🦊'],
  ['ج', 'جمل', '🐫'], ['ح', 'حصان', '🐴'], ['خ', 'خروف', '🐑'], ['د', 'دب', '🐻'], ['ذ', 'ذئب', '🐺'],
  ['ر', 'رمان', '🍎'], ['ز', 'زرافة', '🦒'], ['س', 'سمكة', '🐟'], ['ش', 'شمس', '☀️'], ['ص', 'صقر', '🦅'], ['ض', 'ضفدع', '🐸'], ['ط', 'طائرة', '✈️'], ['ظ', 'ظرف', '✉️'],
  ['ع', 'عصفور', '🐦'], ['غ', 'غزال', '🦌'], ['ف', 'فيل', '🐘'], ['ق', 'قطة', '🐱'], ['ك', 'كلب', '🐶'],
  ['ل', 'ليمون', '🍋'], ['م', 'موز', '🍌'], ['ن', 'نحلة', '🐝'], ['هـ', 'هدهد', '🦜'], ['و', 'وردة', '🌹'],
  ['ي', 'يد', '✋'],
]
const HARAKAT = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ر', 'س', 'ش', 'ع', 'ف', 'ق', 'ل', 'م'].flatMap((L) => [
  [L + 'َ', 'فتحة', '↗️'],
  [L + 'ِ', 'كسرة', '↘️'],
  [L + 'ُ', 'ضمّة', '🔵'],
])
const ARABIC_WORDS = [
  ['ماء', 'Water', '💧'], ['شمس', 'Sun', '☀️'], ['قمر', 'Moon', '🌙'],
  ['بيت', 'House', '🏡'], ['قلم', 'Pen', '🖊️'], ['كتاب', 'Book', '📖'],
  ['وردة', 'Rose', '🌹'], ['سمك', 'Fish', '🐟'],
]
const ARABIC_VOCAB = [
  ['أم', 'Mother', '👩'], ['أب', 'Father', '👨'], ['أخ', 'Brother', '👦'],
  ['أخت', 'Sister', '👧'], ['يد', 'Hand', '✋'], ['عين', 'Eye', '👁️'],
]

// ── Islamic Studies ──
const AR_NUM = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨']

const QURAN = [
  {
    id: 'is-quran-fatiha', title: 'Al-Fatiha', titleAr: 'سورة الفاتحة', surah: 1, emoji: '🕌',
    ayahs: [
      ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', 'الحمد والشكر لله ربّ كل المخلوقات'],
      ['الرَّحْمَٰنِ الرَّحِيمِ', 'الرحمن الرحيم بعباده'],
      ['مَالِكِ يَوْمِ الدِّينِ', 'مالك يوم القيامة'],
      ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'نعبدك وحدك ونطلب العون منك'],
      ['اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'دلّنا على الطريق المستقيم'],
      ['صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ', 'طريق الذين أنعمت عليهم'],
      ['غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', 'غير المغضوب عليهم ولا الضالّين'],
    ],
  },
  {
    id: 'is-quran-ikhlas', title: 'Al-Ikhlas', titleAr: 'سورة الإخلاص', surah: 112, emoji: '🕌',
    ayahs: [
      ['قُلْ هُوَ اللَّهُ أَحَدٌ', 'قل: الله واحد لا شريك له'],
      ['اللَّهُ الصَّمَدُ', 'الله الذي يقصده الناس في حوائجهم'],
      ['لَمْ يَلِدْ وَلَمْ يُولَدْ', 'ليس له ولد ولا والد'],
      ['وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 'لا أحد يشبهه أو يعادله'],
    ],
  },
  {
    id: 'is-quran-falaq', title: 'Al-Falaq', titleAr: 'سورة الفلق', surah: 113, emoji: '🕌',
    ayahs: [
      ['قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', 'قل: أعوذ بربّ الصبح'],
      ['مِنْ شَرِّ مَا خَلَقَ', 'من شرّ كل ما خلق'],
      ['وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ', 'ومن شرّ الليل إذا أظلم'],
      ['وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', 'ومن شرّ الساحرات في العقد'],
      ['وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', 'ومن شرّ الحاسد إذا حسد'],
    ],
  },
  {
    id: 'is-quran-nas', title: 'An-Nas', titleAr: 'سورة الناس', surah: 114, emoji: '🕌',
    ayahs: [
      ['قُلْ أَعُوذُ بِرَبِّ النَّاسِ', 'قل: أعوذ بربّ الناس'],
      ['مَلِكِ النَّاسِ', 'ملك الناس'],
      ['إِلَٰهِ النَّاسِ', 'إله الناس'],
      ['مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', 'من شرّ الوسواس الخنّاس'],
      ['الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', 'الذي يوسوس في صدور الناس'],
      ['مِنَ الْجِنَّةِ وَالنَّاسِ', 'من الجنّ والناس'],
    ],
  },
  {
    id: 'is-quran-kawthar', title: 'Al-Kawthar', titleAr: 'سورة الكوثر', surah: 108, emoji: '🕌',
    ayahs: [
      ['إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', 'أعطيناك الخير الكثير'],
      ['فَصَلِّ لِرَبِّكَ وَانْحَرْ', 'فصلّ لربّك وانحر'],
      ['إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', 'إنّ مُبغضك هو المقطوع من الخير'],
    ],
  },
  {
    id: 'is-quran-asr', title: 'Al-Asr', titleAr: 'سورة العصر', surah: 103, emoji: '🕌',
    ayahs: [
      ['وَالْعَصْرِ', 'قَسَمٌ بالزمن والوقت'],
      ['إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ', 'إنّ الإنسان في خسارة'],
      ['إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', 'إلّا الذين آمنوا وعملوا الصالحات'],
    ],
  },
]

const WUDU = [
  ['النيّة', 'أنوي الوضوء في قلبي', '💭'],
  ['غسل اليدين', 'أغسل يديّ ثلاث مرات', '🧼'],
  ['المضمضة', 'أتمضمض بالماء', '👄'],
  ['الاستنشاق', 'أستنشق الماء في أنفي', '👃'],
  ['غسل الوجه', 'أغسل وجهي', '🙂'],
  ['غسل اليدين إلى المرفقين', 'أغسل يديّ حتى المرفقين', '💪'],
  ['مسح الرأس', 'أمسح رأسي', '👤'],
  ['مسح الأذنين', 'أمسح أذنيّ', '👂'],
  ['غسل الرجلين', 'أغسل رجليّ', '🦶'],
]

const CLEANLINESS = [
  ['النظافة من الإيمان', 'النظافة جزء من ديننا', '✨'],
  ['الوضوء', 'أتوضأ قبل الصلاة', '💧'],
  ['غسل اليدين', 'أغسل يديّ قبل الأكل وبعده', '🧼'],
  ['الاستحمام', 'أستحمّ وأبقى نظيفاً', '🚿'],
  ['تفريش الأسنان', 'أفرّش أسناني كل يوم', '🪥'],
  ['السواك', 'السواك سنّة نبوية', '🌿'],
  ['نظافة الملابس', 'ألبس ملابس نظيفة', '👕'],
  ['نظافة المكان', 'أحافظ على نظافة مكاني', '🏠'],
]

function quranLesson(q) {
  return {
    id: q.id, title: q.title, titleAr: q.titleAr, emoji: q.emoji,
    type: 'quran', surah: q.surah,
    cards: q.ayahs.map(([face, sub], i) => ({
      face, sub, emoji: AR_NUM[i] || String(i + 1), speak: face, lang: 'ar', ayah: i + 1,
    })),
  }
}

// helpers to build vocab cards
const v = (rows, lang, hasAr) => rows.map((r) => {
  if (hasAr) return { face: r[0], sub: r[1], emoji: r[2], speak: r[0], lang }
  return { face: r[0], sub: '', emoji: r[1], speak: r[0], lang }
})
const vAr = (rows) => rows.map((r) => ({ face: r[0], sub: r[1], emoji: r[2], speak: r[0], lang: 'ar' }))
const vEn = (rows) => rows.map((r) => ({ face: r[0], sub: r[1], emoji: r[2], speak: r[0], lang: 'en' }))

export const LESSONS = {
  english: [
    { id: 'en-abc', title: 'Alphabet A–Z', titleAr: 'الحروف A-Z', emoji: '🔤', type: 'vocab',
      cards: ALPHABET.map(([c, w, e]) => ({ face: c, sub: w, emoji: e, speak: `${c}. ${w}`, lang: 'en' })) },
    { id: 'en-phonics', title: 'Phonics Sounds', titleAr: 'الأصوات', emoji: '🔊', type: 'vocab',
      cards: PHONICS.map(([c, w, e]) => ({ face: c, sub: w, emoji: e, speak: w, lang: 'en' })) },
    { id: 'en-sight', title: 'Sight Words', titleAr: 'الكلمات الأساسية', emoji: '👀', type: 'vocab',
      cards: SIGHT_WORDS.map(([w, e]) => ({ face: w, sub: '', emoji: e, speak: w, lang: 'en' })) },
    { id: 'en-sentences', title: 'Simple Sentences', titleAr: 'الجمل البسيطة', emoji: '📝', type: 'vocab',
      cards: SENTENCES.map(([w, e]) => ({ face: w, sub: '', emoji: e, speak: w, lang: 'en' })) },
    { id: 'en-daily', title: 'Daily Words', titleAr: 'المفردات اليومية', emoji: '💬', type: 'vocab',
      cards: vEn(DAILY_WORDS) },
    { id: 'en-colors', title: 'Colors', titleAr: 'الألوان', emoji: '🎨', type: 'vocab',
      cards: vEn(COLORS) },
    { id: 'en-days', title: 'Days of the Week', titleAr: 'أيام الأسبوع', emoji: '📅', type: 'vocab',
      cards: vEn(DAYS) },
  ],
  math: [
    { id: 'ma-numbers', title: 'Numbers 1–20', titleAr: 'الأرقام', emoji: '🔢', type: 'vocab',
      cards: NUMBERS.map((c) => ({ ...c, lang: 'en' })) },
    { id: 'ma-count', title: 'Counting', titleAr: 'العدّ', emoji: '🧮', type: 'vocab',
      cards: [2,3,5,4,6,8,7,10].map((n) => ({ face: String(n), sub: 'count them!', emoji: '🍓'.repeat(n), speak: `count to ${numWord(n)}`, lang: 'en' })) },
    { id: 'ma-add', title: 'Addition', titleAr: 'الجمع', emoji: '➕', type: 'math',
      cards: mathCards('+', 10, 5) },
    { id: 'ma-sub', title: 'Subtraction', titleAr: 'الطرح', emoji: '➖', type: 'math',
      cards: mathCards('-', 10, 9) },
    { id: 'ma-times2', title: 'Times Table 2', titleAr: 'جدول الضرب 2', emoji: '✖️', type: 'math',
      cards: timesTable(2) },
    { id: 'ma-times3', title: 'Times Table 3', titleAr: 'جدول الضرب 3', emoji: '✖️', type: 'math',
      cards: timesTable(3) },
    { id: 'ma-times4', title: 'Times Table 4', titleAr: 'جدول الضرب 4', emoji: '✖️', type: 'math',
      cards: timesTable(4) },
    { id: 'ma-times5', title: 'Times Table 5', titleAr: 'جدول الضرب 5', emoji: '✖️', type: 'math',
      cards: timesTable(5) },
    { id: 'ma-compare', title: 'Compare > < =', titleAr: 'المقارنات', emoji: '⚖️', type: 'vocab',
      cards: COMPARE.map(([f, s, e]) => ({ face: f, sub: s, emoji: e, speak: s, lang: 'en' })) },
    { id: 'ma-shapes', title: 'Shapes', titleAr: 'الأشكال', emoji: '🔷', type: 'vocab',
      cards: vEn(SHAPES) },
  ],
  social: [
    { id: 'so-family', title: 'Me & My Family', titleAr: 'أنا وأسرتي', emoji: '👨‍👩‍👧‍👦', type: 'vocab', cards: vEn(FAMILY) },
    { id: 'so-school', title: 'My School', titleAr: 'المدرسة', emoji: '🏫', type: 'vocab', cards: vEn(SCHOOL) },
    { id: 'so-community', title: 'Community', titleAr: 'المجتمع', emoji: '🏘️', type: 'vocab', cards: vEn(COMMUNITY) },
    { id: 'so-transport', title: 'Transport', titleAr: 'وسائل النقل', emoji: '🚗', type: 'vocab', cards: vEn(TRANSPORT) },
    { id: 'so-jobs', title: 'Jobs', titleAr: 'المهن', emoji: '👷', type: 'vocab', cards: vEn(JOBS) },
    { id: 'so-env', title: 'Our Environment', titleAr: 'البيئة', emoji: '🌳', type: 'vocab', cards: vEn(ENVIRONMENT) },
  ],
  arabic: [
    { id: 'ar-letters', title: 'Arabic Letters', titleAr: 'الحروف العربية', emoji: '🔠', type: 'vocab',
      cards: ARABIC_LETTERS.map(([c, w, e]) => ({ face: c, sub: w, emoji: e, speak: c, lang: 'ar' })) },
    { id: 'ar-harakat', title: 'Harakat', titleAr: 'الحركات', emoji: '〰️', type: 'vocab',
      cards: HARAKAT.map(([c, w, e]) => ({ face: c, sub: w, emoji: e, speak: c, lang: 'ar' })) },
    { id: 'ar-words', title: 'Simple Words', titleAr: 'الكلمات البسيطة', emoji: '📜', type: 'vocab',
      cards: ARABIC_WORDS.map(([c, w, e]) => ({ face: c, sub: w, emoji: e, speak: c, lang: 'ar' })) },
    { id: 'ar-vocab', title: 'Basic Vocab', titleAr: 'المفردات الأساسية', emoji: '🗣️', type: 'vocab',
      cards: ARABIC_VOCAB.map(([c, w, e]) => ({ face: c, sub: w, emoji: e, speak: c, lang: 'ar' })) },
  ],
  islam: [
    ...QURAN.map(quranLesson),
    { id: 'is-wudu', title: 'Wudu Steps', titleAr: 'خطوات الوضوء', emoji: '💧', type: 'vocab',
      cards: vAr(WUDU) },
    { id: 'is-clean', title: 'Cleanliness', titleAr: 'النظافة', emoji: '✨', type: 'vocab',
      cards: vAr(CLEANLINESS) },
  ],
}

export function getSubject(id) {
  return SUBJECTS.find((s) => s.id === id)
}
export function getLessons(subjectId) {
  return LESSONS[subjectId] || []
}
export function getLesson(subjectId, lessonId) {
  return (LESSONS[subjectId] || []).find((l) => l.id === lessonId)
}
export function totalLessons(subjectId) {
  return (LESSONS[subjectId] || []).length
}
