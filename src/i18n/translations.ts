import type {
  ActivityId,
  ActivityMeta,
  ActivityRound,
  IslandId,
  IslandMeta,
  Language,
} from '../types/kinffun';
import { AUDIO_MANIFEST } from '../audio/manifest';

export const UI_COPY: Record<
  Language,
  {
    gateBadge: string;
    gateTitle: string;
    gateSubtitle: string;
    gateNameLabel: string;
    gateNamePlaceholder: string;
    gateAvatarLabel: string;
    gateCta: string;
    heyPrefix: string;
    islandsCount: (done: number) => string;
    holdPrompt: (sec: number) => string;
    holdShortHint: string;
    startPlaying: string;
    doneBadge: string;
    stepLabel: (step: number) => string;
    lockedIslandHint: (islandName: string) => string;
    lockedActivityHint: (step: number) => string;
    nextStep: string;
    stickerUnlocked: string;
    islandCompleteBadge: string;
    islandCompleteNote: (islandName: string) => string;
    stageCompleteBadge: (stage: string) => string;
    stageCompleteNote: (childName: string, stage: string) => string;
    starsShowcaseTitle: string;
    stickersShowcaseTitle: string;
    boardShowcaseTitle: string;
    starsTab: string;
    stickersTab: string;
    boardTab: string;
    lettersBoardTitle: string;
    numbersBoardTitle: string;
    boardProgressLabel: (letters: number, totalLetters: number, numbers: number, totalNumbers: number) => string;
    slowVoiceLabel: string;
    activitiesDoneLabel: (done: number, total: number) => string;
    stickersProgressLabel: (done: number, total: number) => string;
    stickerLockedHint: (activityTitle: string) => string;
    closeLabel: string;
    rewardSummary: (title: string, stars: number) => string;
    backToMap: string;
    parentTitle: string;
    languageSection: string;
    stageSection: string;
    weeklyPlay: string;
    homeTest: string;
    sessionsLabel: string;
    goldenStarsLabel: string;
    cambridgeAreas: string;
    sessionsSuffix: string;
    audioSection: string;
    audioModes: { auto: string; voicestudio_only: string; tts_only: string };
    sfxToggle: string;
    freePlaySection: string;
    freePlayToggle: string;
    freePlayDesc: string;
    resetBtn: string;
    confirmReset: string;
    cancel: string;
    weekDays: string[];
    stageAges: { EY1: string; EY2: string; EY3: string };
    game: {
      wellDone: string;
      lookGlow: string;
      tryAgain: string;
      dragHint: string;
      greatPlace: (label: string) => string;
      tryAnotherBasket: string;
      glowBasket: string;
      tapToPlace: string;
      dropHere: string;
      countHint: string;
      countSuccess: (n: number, label: string) => string;
      countTooMany: (target: number) => string;
      countAddMore: (target: number, missing: number) => string;
      bowlEmpty: (label: string) => string;
      inBowl: string;
      check: string;
      allInBowl: string;
      patternHint: string;
      patternFixed: string;
      patternGlow: string;
      patternTry: string;
      flashlightHint: string;
      flashlightFoundOne: (remaining: number) => string;
      flashlightLit: (letter: string, word: string) => string;
      flashlightGlow: string;
      bubbleHint: string;
      bubbleFoundOne: (remaining: number) => string;
      bubbleDone: (value: string) => string;
      bubbleGlow: string;
    };
  }
> = {
  en: {
    gateBadge: 'Cambridge Early Years · Ages 3–6',
    gateTitle: 'Kinffun Island',
    gateSubtitle: 'Playful English phonics, numbers, and feelings adventure!',
    gateNameLabel: 'Your Name',
    gateNamePlaceholder: 'Type your name...',
    gateAvatarLabel: 'Choose Your Buddy',
    gateCta: 'Tap to Play!',
    heyPrefix: 'Hey,',
    islandsCount: (done) => `${done}/3 Islands`,
    holdPrompt: (sec) => `Hold... ${sec}s`,
    holdShortHint: 'Hold 3s',
    startPlaying: 'Start Playing',
    doneBadge: 'Done',
    stepLabel: (step) => `Step ${step}`,
    lockedIslandHint: (islandName) => `Finish ${islandName} first!`,
    lockedActivityHint: (step) => `Finish Step ${step} first`,
    nextStep: 'Continue to Next Step',
    stickerUnlocked: 'Sticker Unlocked!',
    islandCompleteBadge: 'Island Complete!',
    islandCompleteNote: (islandName) =>
      `Amazing! You cleared ${islandName} and unlocked the next island!`,
    stageCompleteBadge: (stage) => `Cambridge ${stage} Champion!`,
    stageCompleteNote: (childName, stage) =>
      `Bravo ${childName}! You completed all 3 islands in ${stage}!`,
    starsShowcaseTitle: 'Golden Stars',
    stickersShowcaseTitle: 'Sticker Achievements',
    boardShowcaseTitle: 'ABC & 123 Board',
    starsTab: 'Stars',
    stickersTab: 'Stickers',
    boardTab: 'Board',
    lettersBoardTitle: 'Letters Collected (ABC)',
    numbersBoardTitle: 'Numbers Collected (1–12)',
    boardProgressLabel: (l, tl, n, tn) => `${l}/${tl} Letters · ${n}/${tn} Numbers lit up`,
    slowVoiceLabel: 'Slow',
    activitiesDoneLabel: (done, total) => `${done}/${total} games finished`,
    stickersProgressLabel: (done, total) => `${done} of ${total} stickers collected`,
    stickerLockedHint: (activityTitle) => `Finish ${activityTitle}`,
    closeLabel: 'Close',
    rewardSummary: (title, stars) =>
      `You finished ${title} and earned ${stars} golden stars!`,
    backToMap: 'Back to Island Map',
    parentTitle: 'Parent Progress',
    languageSection: 'App & Voice Language',
    stageSection: 'Cambridge Early Years Stage',
    weeklyPlay: 'Weekly Play',
    homeTest: 'Home Test',
    sessionsLabel: 'Sessions',
    goldenStarsLabel: 'Golden Stars',
    cambridgeAreas: 'Cambridge Areas',
    sessionsSuffix: 'sessions',
    audioSection: 'Guide Voice',
    audioModes: {
      auto: 'Character Voice (Auto)',
      voicestudio_only: 'Character Voice Only',
      tts_only: 'Device Browser Voice',
    },
    sfxToggle: 'Gentle Sound Effects (Chimes)',
    freePlaySection: 'Learning Path Control',
    freePlayToggle: 'Unlock All Islands (Free Play)',
    freePlayDesc: 'Let parents or teachers open any island & game without waiting for Step 1.',
    resetBtn: 'Reset Local Progress',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    weekDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    stageAges: { EY1: 'Ages 3–4', EY2: 'Ages 4–5', EY3: 'Ages 5–6' },
    game: {
      wellDone: 'Well done!',
      lookGlow: 'Look at the glowing picture!',
      tryAgain: 'Almost! Listen closely and try again.',
      dragHint: 'Drag an item to its basket, or tap an item then tap the basket.',
      greatPlace: (label) => `Great! ${label} goes right there!`,
      tryAnotherBasket: 'Almost! Try another picture or basket.',
      glowBasket: 'Look at the glowing basket!',
      tapToPlace: 'Tap here to place!',
      dropHere: 'Drop here',
      countHint: 'Drag or tap items into the bowl, then press Check.',
      countSuccess: (n, label) => `Yum! ${n} ${label.toLowerCase()}s! Great counting!`,
      countTooMany: (target) =>
        `Too many! We want ${target}. Tap an item in the bowl to take it out.`,
      countAddMore: (target, missing) =>
        `Almost! We want ${target}. Add ${missing} more!`,
      bowlEmpty: (label) => `Drag or tap ${label.toLowerCase()}s into the bowl`,
      inBowl: 'In bowl:',
      check: 'Check',
      allInBowl: 'All items are in the bowl!',
      patternHint: 'Tap or drag the missing tile into the bridge!',
      patternFixed: 'Bridge fixed! Well done!',
      patternGlow: 'Look at the glowing tile!',
      patternTry: 'Almost! Look closely at the pattern.',
      flashlightHint: 'Move the light around the dark room and tap the hidden letters!',
      flashlightFoundOne: (remaining) =>
        remaining === 1 ? 'Awesome! 1 more letter to light up the room!' : `Great find! ${remaining} more to go!`,
      flashlightLit: (letter, word) => `The lamp lit up! "${letter}" for ${word}!`,
      flashlightGlow: 'Look at the glowing firefly letters!',
      bubbleHint: 'Pop all 3 soap bubbles with the matching number!',
      bubbleFoundOne: (remaining) =>
        remaining === 1 ? 'Pop! Just 1 more bubble!' : `Pop! ${remaining} more bubbles to go!`,
      bubbleDone: (value) => `Splash! You popped all 3 "${value}" bubbles!`,
      bubbleGlow: 'Look at the glowing golden bubbles!',
    },
  },
  id: {
    gateBadge: 'Cambridge Early Years · Usia 3–6 Tahun',
    gateTitle: 'Ayo Main di Kinffun!',
    gateSubtitle: 'Belajar bunyi huruf, berhitung, dan perasaan sambil bermain seru!',
    gateNameLabel: 'Nama Kamu',
    gateNamePlaceholder: 'Tulis namamu di sini...',
    gateAvatarLabel: 'Pilih Avatarmu',
    gateCta: 'Yuk, Mulai Main!',
    heyPrefix: 'Hai,',
    islandsCount: (done) => `${done}/3 Pulau Seru`,
    holdPrompt: (sec) => `Tahan... ${sec}d`,
    holdShortHint: 'Tahan 3 detik',
    startPlaying: 'Main Yuk!',
    doneBadge: 'Hebat!',
    stepLabel: (step) => `Langkah ${step}`,
    lockedIslandHint: (islandName) => `Selesaikan ${islandName} dulu ya!`,
    lockedActivityHint: (step) => `Selesaikan Langkah ${step} dulu`,
    nextStep: 'Lanjut ke Langkah Berikutnya',
    stickerUnlocked: 'Yeay! Dapat Stiker Baru!',
    islandCompleteBadge: 'Pulau Tamat!',
    islandCompleteNote: (islandName) =>
      `Keren! Kamu menamatkan ${islandName} dan membuka pulau berikutnya!`,
    stageCompleteBadge: (stage) => `Juara Cambridge ${stage}!`,
    stageCompleteNote: (childName, stage) =>
      `Hebat sekali ${childName}! Kamu menamatkan semua 3 pulau di tahap ${stage}!`,
    starsShowcaseTitle: 'Bintang Emas',
    stickersShowcaseTitle: 'Koleksi Achievement',
    boardShowcaseTitle: 'Papan ABC & 123',
    starsTab: 'Bintang',
    stickersTab: 'Stiker',
    boardTab: 'Papan',
    lettersBoardTitle: 'Papan Huruf (ABC)',
    numbersBoardTitle: 'Papan Angka (1–12)',
    boardProgressLabel: (l, tl, n, tn) => `${l}/${tl} Huruf · ${n}/${tn} Angka menyala`,
    slowVoiceLabel: 'Pelan',
    activitiesDoneLabel: (done, total) => `${done}/${total} game selesai`,
    stickersProgressLabel: (done, total) => `${done} dari ${total} stiker terkumpul`,
    stickerLockedHint: (activityTitle) => `Selesaikan ${activityTitle}`,
    closeLabel: 'Tutup',
    rewardSummary: (title, stars) =>
      `Kamu sudah menamatkan ${title} dan dapat ${stars} bintang emas!`,
    backToMap: 'Kembali ke Peta Pulau',
    parentTitle: 'Progres Orang Tua',
    languageSection: 'Bahasa Aplikasi & Suara',
    stageSection: 'Tahap Belajar Anak',
    weeklyPlay: 'Main Minggu Ini',
    homeTest: 'Uji di Rumah',
    sessionsLabel: 'Sesi Main',
    goldenStarsLabel: 'Bintang Emas',
    cambridgeAreas: 'Perkembangan Cambridge',
    sessionsSuffix: 'kali main',
    audioSection: 'Suara Pemandu',
    audioModes: {
      auto: 'Suara Karakter (Otomatis)',
      voicestudio_only: 'Hanya Suara Karakter',
      tts_only: 'Suara Bawaan Browser',
    },
    sfxToggle: 'Suara Efek Ceria (Chimes)',
    freePlaySection: 'Kontrol Urutan Belajar',
    freePlayToggle: 'Mode Bebas (Buka Semua Pulau)',
    freePlayDesc: 'Izinkan orang tua/guru membuka pulau & game mana saja tanpa menunggu Langkah 1.',
    resetBtn: 'Ulangi Progres dari Awal',
    confirmReset: 'Ya, Ulangi',
    cancel: 'Batal',
    weekDays: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    stageAges: { EY1: 'Usia 3–4', EY2: 'Usia 4–5', EY3: 'Usia 5–6' },
    game: {
      wellDone: 'Wah, pintar banget!',
      lookGlow: 'Coba lihat gambar yang bersinar ya!',
      tryAgain: 'Yuk coba sekali lagi, dengar baik-baik ya!',
      dragHint: 'Seret gambar ke keranjang, atau ketuk gambar lalu ketuk keranjangnya ya!',
      greatPlace: (label) => `Asyik! ${label} pas banget di situ!`,
      tryAnotherBasket: 'Oops, belum pas! Coba gambar atau keranjang lain yuk.',
      glowBasket: 'Lihat keranjang yang bersinar emas ya!',
      tapToPlace: 'Ketuk sini yuk!',
      dropHere: 'Taruh sini',
      countHint: 'Kasih makanan ke kelinci yuk, lalu tekan Cek Yuk!',
      countSuccess: (n, label) => `Hore! ${n} ${label.toLowerCase()} pas banget! Pintar berhitung!`,
      countTooMany: (target) =>
        `Wah, kelincinya kekenyangan! Kita butuh ${target}. Ketuk satu di mangkuk untuk diambil lagi ya.`,
      countAddMore: (target, missing) =>
        `Kelincinya masih lapar nih! Kita butuh ${target}, tambah ${missing} lagi yuk!`,
      bowlEmpty: (label) => `Seret atau ketuk ${label.toLowerCase()} ke kelinci`,
      inBowl: 'Di mangkuk:',
      check: 'Cek Yuk!',
      allInBowl: 'Wah, semua sudah di mangkuk!',
      patternHint: 'Bantu pilih ubin yang hilang buat menyambung jembatan yuk!',
      patternFixed: 'Yeay! Jembatannya sudah nyambung!',
      patternGlow: 'Coba lihat ubin yang bersinar ya!',
      patternTry: 'Hampir pas! Yuk perhatikan urutannya lagi.',
      flashlightHint: 'Geser cahaya senter di kamar gelap lalu ketuk huruf yang cocok ya!',
      flashlightFoundOne: (remaining) =>
        remaining === 1 ? 'Hebat! Tinggal 1 huruf lagi supaya lampu menyala!' : `Asyik! Tinggal ${remaining} huruf lagi!`,
      flashlightLit: (letter, word) => `Lampunya menyala! Huruf "${letter}" seperti ${word}!`,
      flashlightGlow: 'Lihat huruf yang bersinar emas ya!',
      bubbleHint: 'Pecahkan 3 balon sabun dengan angka yang cocok ya!',
      bubbleFoundOne: (remaining) =>
        remaining === 1 ? 'Plop! Tinggal 1 balon sabun lagi!' : `Plop! Tinggal ${remaining} balon lagi!`,
      bubbleDone: (value) => `Hore! Semua 3 balon angka "${value}" berhasil dipecahkan!`,
      bubbleGlow: 'Lihat balon sabun yang bersinar emas ya!',
    },
  },
};

const ISLAND_ID_LABELS: Record<IslandId, { name: string; areaLabel: string }> = {
  phonics_bay: { name: 'Pulau Huruf', areaLabel: 'Bunyi Huruf & Kata' },
  number_meadow: { name: 'Taman Angka', areaLabel: 'Berhitung & Pola' },
  wonder_woods: { name: 'Hutan Cerita', areaLabel: 'Perasaan & Alam' },
};

const ACTIVITY_ID_LABELS: Record<
  ActivityId,
  { title: string; subtitle: string; stickerLabel: string }
> = {
  sound_safari: {
    title: 'Tebak Bunyi',
    subtitle: 'Dengar bunyinya, lalu pilih gambar yang cocok!',
    stickerLabel: 'Jagoan Bunyi',
  },
  letter_basket: {
    title: 'Keranjang Huruf',
    subtitle: 'Yuk masukkan gambar ke keranjang huruf yang pas!',
    stickerLabel: 'Pintar Huruf',
  },
  flashlight_finder: {
    title: 'Senter Huruf',
    subtitle: 'Sorot kamar gelap pakai senter dan temukan huruf bersembunyi!',
    stickerLabel: 'Penjelajah Malam',
  },
  count_feed: {
    title: 'Kasih Makan Kelinci',
    subtitle: 'Ayo hitung sambil kasih makan kelinci lapar!',
    stickerLabel: 'Sahabat Kelinci',
  },
  pattern_bridge: {
    title: 'Jembatan Pola',
    subtitle: 'Bantu sambung jembatan yang bolong, yuk!',
    stickerLabel: 'Jagoan Pola',
  },
  bubble_pop: {
    title: 'Balon Sabun Angka',
    subtitle: 'Pecahkan gelembung sabun dengan angka yang cocok!',
    stickerLabel: 'Jagoan Balon',
  },
  feelings_mirror: {
    title: 'Tebak Perasaan',
    subtitle: 'Dengar ceritanya, kira-kira dia merasa apa ya?',
    stickerLabel: 'Anak Baik Hati',
  },
  habitat_sort: {
    title: 'Rumah Siapa Ini?',
    subtitle: 'Ayo antar hewan & benda ke tempat tinggalnya!',
    stickerLabel: 'Sahabat Alam',
  },
};

const LABEL_ID_MAP: Record<string, string> = {
  Carrot: 'Wortel',
  Apple: 'Apel',
  Star: 'Bintang',
  Sun: 'Matahari',
  Moon: 'Bulan',
  Ball: 'Bola',
  Cat: 'Kucing',
  Dog: 'Anjing',
  Fish: 'Ikan',
  Happy: 'Senang',
  Sad: 'Sedih',
  Angry: 'Marah',
  Calm: 'Tenang',
  Land: 'Darat',
  Water: 'Air',
  Daytime: 'Siang',
  Nighttime: 'Malam',
  'Day Sky': 'Langit Siang',
  'Night Sky': 'Langit Malam',
  'Land Habitat': 'Habitat Darat',
  'Water Habitat': 'Habitat Air',
  Meadow: 'Padang Rumput',
  Ocean: 'Lautan',
  Living: 'Makhluk Hidup',
  'Living Things': 'Makhluk Hidup',
  'Non-Living': 'Benda Mati',
  Objects: 'Benda',
  Toys: 'Mainan',
  'Star Toy': 'Mainan Bintang',
  'Share an Apple': 'Berbagi Apel',
  'Shout Loudly': 'Berteriak Keras',
  'Walk Away': 'Pergi Menjauh',
  'Take a Deep Breath': 'Tarik Napas Pelan',
  'Throw Blocks': 'Melempar Balok',
  'Stay Mad': 'Tetap Marah',
  'Invite to Play Ball': 'Ajak Main Bola',
  'Look Away': 'Tidak Peduli',
  'Make a Grumpy Face': 'Cemberut',
  'Share a Ball': 'Berbagi Bola',
  'Hide Both Balls': 'Sembunyikan Bola',
  'Sit Alone': 'Duduk Sendiri',
  'Breathe & Read': 'Tarik Napas & Baca',
  'Jump & Shout': 'Lompat & Teriak',
  'Worry Alone': 'Cemas Sendiri',
  'Cheer & Smile': 'Beri Pujian & Senyum',
  'Knock It Down': 'Merobohkannya',
  'Turn Away': 'Memalingkan Wajah',
};

function translateLabel(label: string, keepEnglishPhonics = false): string {
  if (keepEnglishPhonics) return label;
  if (label.startsWith('Letter ')) return label.replace('Letter ', 'Huruf ');
  if (label.endsWith(' Basket')) return `Keranjang ${label.replace(' Basket', '')}`;
  return LABEL_ID_MAP[label] ?? label;
}

export function localizeIsland(island: IslandMeta, lang: Language): IslandMeta {
  if (lang === 'en') return island;
  const idInfo = ISLAND_ID_LABELS[island.id];
  return { ...island, name: idInfo.name, areaLabel: idInfo.areaLabel };
}

export function localizeActivity(activity: ActivityMeta, lang: Language): ActivityMeta {
  if (lang === 'en') return activity;
  const idInfo = ACTIVITY_ID_LABELS[activity.id];
  return {
    ...activity,
    title: idInfo.title,
    subtitle: idInfo.subtitle,
    stickerLabel: idInfo.stickerLabel,
  };
}

export function localizeRound(
  round: ActivityRound,
  lang: Language,
  isPhonicsActivity = false
): ActivityRound {
  if (lang === 'en') return round;
  const manifest = AUDIO_MANIFEST[round.promptAudioKey];
  const idPrompt = manifest?.id.voiceStudioText ?? round.promptSubtitle;

  if (round.kind === 'tap_choice') {
    return {
      ...round,
      promptTitle: isPhonicsActivity
        ? round.badgeText
          ? `Cari bunyi "${round.badgeText}" yuk!`
          : round.promptTitle
        : idPrompt,
      promptSubtitle: isPhonicsActivity
        ? idPrompt
        : 'Pilih gambar yang paling cocok ya!',
      options: round.options.map((opt) => ({
        ...opt,
        label: translateLabel(opt.label, isPhonicsActivity),
      })),
    };
  }

  if (round.kind === 'drag_sort') {
    return {
      ...round,
      promptTitle: idPrompt,
      promptSubtitle: isPhonicsActivity
        ? 'Seret gambar ke keranjang, atau ketuk gambar lalu ketuk keranjangnya ya!'
        : 'Seret gambar ke tempatnya, atau ketuk gambar lalu ketuk tempatnya ya!',
      zones: round.zones.map((z) => ({
        ...z,
        label: translateLabel(z.label, false),
      })),
      items: round.items.map((it) => ({
        ...it,
        label: translateLabel(it.label, isPhonicsActivity),
      })),
    };
  }

  if (round.kind === 'count_drag') {
    const idItem = translateLabel(round.itemLabel, false);
    return {
      ...round,
      promptTitle:
        round.prePlaced > 0
          ? `${round.prePlaced} + ${round.targetTotal - round.prePlaced} = ${round.targetTotal} ${idItem}`
          : `Kasih Kelinci ${round.targetTotal} ${idItem} yuk!`,
      promptSubtitle: idPrompt,
      itemLabel: idItem,
    };
  }

  if (round.kind === 'flashlight_find') {
    const isCase = round.promptAudioKey === 'phonics.flashlight.case';
    return {
      ...round,
      promptTitle: isCase
        ? `Cari 3 huruf kecil "${round.targets.find((t) => t.isTarget)?.label ?? round.targetDisplay}" untuk ${round.targetDisplay}!`
        : `Sorot senter & temukan 3 huruf "${round.targetDisplay}"!`,
      promptSubtitle: idPrompt,
    };
  }

  if (round.kind === 'bubble_pop') {
    const isSum = round.promptAudioKey === 'math.bubble.sum';
    return {
      ...round,
      promptTitle: isSum
        ? `Hitung ${round.targetPromptBadge}, lalu pecahkan 3 balonnya!`
        : `Pecahkan 3 balon sabun angka ${round.targetPromptBadge}!`,
      promptSubtitle: idPrompt,
    };
  }

  return {
    ...round,
    promptTitle: 'Yuk Sambung Jembatan Polanya!',
    promptSubtitle: idPrompt,
    sequence: round.sequence.map((t) => (t ? { ...t, label: translateLabel(t.label) } : null)),
    options: round.options.map((o) => ({ ...o, label: translateLabel(o.label) })),
  };
}
