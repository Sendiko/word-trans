export type Language = "eng" | "ind";
export type WordLength = 4 | 5 | 6 | 7;

export interface PuzzleDef {
  start: string;
  target: string;
  midHint: string;
  diff: string;
}

export interface LivePuzzle {
  start: string;
  target: string;
  path: string[];
  source?: string;
}

export const WORD_LENGTHS: WordLength[] = [4, 5, 6, 7];

export const PUZZLE_SETS: Record<Language, Record<WordLength, PuzzleDef[]>> = {
  eng: {
    4: [{ start: "PLAY", target: "THUS", midHint: "SLAY → SHAY → ...", diff: "Quick warm-up" }],
    5: [{ start: "STONE", target: "MONEY", midHint: "SHONE → PHONE → ...", diff: "Balanced" }],
    6: [{ start: "BRIGHT", target: "FLIGHT", midHint: "FRIGHT → FLIGHT", diff: "Thoughtful" }],
    7: [{ start: "RUNNING", target: "WALKING", midHint: "CUNNING → CANNING → ...", diff: "Deep challenge" }],
  },
  ind: {
    4: [{ start: "KATA", target: "BUKU", midHint: "BATA → BATU → BAKU", diff: "Pemanasan cepat" }],
    5: [{ start: "BUBUR", target: "JALUR", midHint: "SUBUR → SABUR → SALUR", diff: "Seimbang" }],
    6: [{ start: "BARANG", target: "TERANG", midHint: "TARANG → TERANG", diff: "Menantang" }],
    7: [{ start: "BERLAKU", target: "BERBUKU", midHint: "BERBAKU → BERBUKU", diff: "Tantangan penuh" }],
  },
};

export interface UICopy {
  subtitle: string;
  langLabel: string;
  lengthLabel: string;
  badge: string;
  meta: string;
  startWordLabel: string;
  targetWordLabel: string;
  caption: string;
  footerNote: string;
  ctaPrefix: string;
  ctaSuffix: string;
  unit: string;
  unitShort: string;
  stepsLabel: string;
  targetLabel: string;
  modeSuffix: string;
  inputLabel: string;
  placeholder: string;
  submitLabel: string;
  submitShortLabel: string;
  checkingLabel: string;
  loadingPuzzleLabel: string;
  goalCaption: string;
  lengthTitle: string;
  lengthHint: string;
  controlsTitle: string;
  controlsDesc: string;
  undoLabel: string;
  resetLabel: string;
  hintLabel: string;
  hintShortLabel: string;
  newPuzzleLabel: string;
  unsolvableLabel: string;
  unsolvableShortLabel: string;
  checkingSolvableLabel: string;
  actuallySolvableMsg: (steps: number, nextWord: string | null) => string;
  confirmedUnsolvableMsg: string;
  errLength: (n: number) => string;
  errOneLetter: string;
  errNotInDict: string;
  errDuplicate: string;
  solvedMsg: string;
  hintPrefix: string;
  hintFallback: string;
  modalTitle: string;
  modalDesc: string;
  setupRules: [string, string, string];
  gameplayRules: [string, string, string];
  gotIt: string;
}

export const UI_COPY: Record<Language, UICopy> = {
  eng: {
    subtitle: "Bilingual word transition puzzle · Classic relaxed play",
    langLabel: "Dictionary Language",
    lengthLabel: "Word Length",
    badge: "Classic · Relaxed",
    meta: "1 letter per step",
    startWordLabel: "Start Word",
    targetWordLabel: "Target Word",
    caption: "Change one letter per step to bridge the start and target words.",
    footerNote: "No timers, no streaks — play at your own pace.",
    ctaPrefix: "Start ",
    ctaSuffix: "-Letter Puzzle",
    unit: "Letters",
    unitShort: "Letters",
    stepsLabel: "Steps",
    targetLabel: "Target",
    modeSuffix: " Letters · Classic",
    inputLabel: "Next Word (change 1 letter)",
    placeholder: "Type next word...",
    submitLabel: "Add Step",
    submitShortLabel: "Add",
    checkingLabel: "Checking...",
    loadingPuzzleLabel: "Loading puzzle...",
    goalCaption: "Goal Word",
    lengthTitle: "Word Length",
    lengthHint: "4 to 7 letters",
    controlsTitle: "Puzzle Controls",
    controlsDesc: "Take your time — undo, reset, or peek at a hint anytime.",
    undoLabel: "Undo",
    resetLabel: "Reset",
    hintLabel: "Suggest Next Word",
    hintShortLabel: "Hint",
    newPuzzleLabel: "New Puzzle",
    unsolvableLabel: "Report Unsolvable",
    unsolvableShortLabel: "Unsolvable",
    checkingSolvableLabel: "Checking path...",
    actuallySolvableMsg: (steps, nextWord) =>
      nextWord
        ? `Actually solvable! A path exists in ${steps} steps (try "${nextWord}" next).`
        : `Actually solvable! A valid word path exists in ${steps} steps.`,
    confirmedUnsolvableMsg:
      "Confirmed unsolvable — no valid path found. Pick a new puzzle!",
    errLength: (n) => `Word must be ${n} letters.`,
    errOneLetter: "Change exactly one letter from the last word.",
    errNotInDict: "Not recognized in dictionary — try another word.",
    errDuplicate: "You already used that word in this chain.",
    solvedMsg: "Puzzle complete! You reached the goal word.",
    hintPrefix: "Suggested next step:",
    hintFallback: "Try undoing a step to get back onto a valid word path.",
    modalTitle: "How to Play",
    modalDesc: "Classic relaxed word transition",
    setupRules: [
      "1. Change only one letter at a time to form a new valid word.",
      "2. Reach the target word in as few or as many steps as you like.",
      "3. Switch between Indonesian (IND) and English (ENG) anytime.",
    ],
    gameplayRules: [
      "1. Change only one letter at a time to form a new valid word.",
      "2. Highlighted tiles show which letter changed from the previous step.",
      "3. Reach the gold goal word at your own pace.",
    ],
    gotIt: "Got it",
  },
  ind: {
    subtitle: "Teka-teki transisi kata dwibahasa · Mode santai",
    langLabel: "Bahasa Kamus",
    lengthLabel: "Panjang Kata",
    badge: "Klasik · Santai",
    meta: "1 huruf per langkah",
    startWordLabel: "Kata Awal",
    targetWordLabel: "Kata Tujuan",
    caption: "Ubah satu huruf per langkah untuk menghubungkan kata awal dan tujuan.",
    footerNote: "Tanpa batas waktu, tanpa tekanan — mainkan dengan santai.",
    ctaPrefix: "Mulai Teka-Teki ",
    ctaSuffix: " Huruf",
    unit: "Huruf",
    unitShort: "Huruf",
    stepsLabel: "Langkah",
    targetLabel: "Tujuan",
    modeSuffix: " Huruf · Klasik",
    inputLabel: "Kata Berikutnya (ubah 1 huruf)",
    placeholder: "Ketik kata baru...",
    submitLabel: "Tambah",
    submitShortLabel: "Tambah",
    checkingLabel: "Memeriksa...",
    loadingPuzzleLabel: "Memuat soal...",
    goalCaption: "Kata Tujuan",
    lengthTitle: "Panjang Kata",
    lengthHint: "4 sampai 7 huruf",
    controlsTitle: "Kontrol Permainan",
    controlsDesc: "Santai saja — batalkan, ulangi, atau lihat petunjuk kapan pun.",
    undoLabel: "Batalkan",
    resetLabel: "Ulangi",
    hintLabel: "Petunjuk Kata",
    hintShortLabel: "Petunjuk",
    newPuzzleLabel: "Soal Baru",
    unsolvableLabel: "Laporkan Buntu",
    unsolvableShortLabel: "Buntu",
    checkingSolvableLabel: "Memeriksa jalur...",
    actuallySolvableMsg: (steps, nextWord) =>
      nextWord
        ? `Sebenarnya bisa diselesaikan! Ada jalur ${steps} langkah (coba "${nextWord}").`
        : `Sebenarnya bisa diselesaikan! Ada jalur kata dalam ${steps} langkah.`,
    confirmedUnsolvableMsg:
      "Terbukti buntu — tidak ada jalur kata yang valid. Coba soal baru!",
    errLength: (n) => `Kata harus terdiri dari ${n} huruf.`,
    errOneLetter: "Ubah tepat satu huruf dari kata sebelumnya.",
    errNotInDict: "Kata tidak ditemukan di kamus — coba kata lain.",
    errDuplicate: "Kata tersebut sudah dipakai di rantai ini.",
    solvedMsg: "Selesai! Kamu berhasil mencapai kata tujuan.",
    hintPrefix: "Saran langkah berikutnya:",
    hintFallback: "Coba batalkan satu langkah untuk kembali ke jalur kata.",
    modalTitle: "Cara Bermain",
    modalDesc: "Transisi kata klasik tanpa batas waktu",
    setupRules: [
      "1. Ubah tepat satu huruf setiap langkah menjadi kata baku baru.",
      "2. Capai kata tujuan dengan langkah santai tanpa penghitung waktu.",
      "3. Pilih kamus Bahasa Indonesia (IND) atau Inggris (ENG).",
    ],
    gameplayRules: [
      "1. Ubah tepat satu huruf setiap langkah menjadi kata baku baru.",
      "2. Kotak berwarna menandai huruf yang berubah dari langkah sebelumnya.",
      "3. Capai kata tujuan berwarna emas dengan santai.",
    ],
    gotIt: "Mengerti",
  },
};

export function diffCount(a: string, b: string): number {
  if (a.length !== b.length) return -1;
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) count++;
  }
  return count;
}

const clientValidationCache = new Map<string, boolean>();

export async function validateWordApi(lang: Language, word: string): Promise<boolean> {
  const upper = word.toUpperCase();
  const key = `${lang}:${upper}`;
  if (clientValidationCache.has(key)) {
    return clientValidationCache.get(key)!;
  }

  const res = await fetch(
    `/api/word/validate?lang=${encodeURIComponent(lang)}&word=${encodeURIComponent(upper)}`
  );
  if (!res.ok) return false;
  const data = (await res.json()) as { valid?: boolean; source?: string };
  const isValid = Boolean(data.valid);
  if (data.source !== "unavailable") {
    clientValidationCache.set(key, isValid);
  }
  return isValid;
}

export async function fetchRandomPuzzle(
  lang: Language,
  length: WordLength
): Promise<LivePuzzle> {
  try {
    const res = await fetch(
      `/api/word/puzzle?lang=${encodeURIComponent(lang)}&length=${length}`
    );
    if (res.ok) {
      return (await res.json()) as LivePuzzle;
    }
  } catch {
    // Fallback to preview sample
  }
  const fallback = PUZZLE_SETS[lang][length][0];
  return {
    start: fallback.start,
    target: fallback.target,
    path: [fallback.start, fallback.target],
    source: "offline-fallback",
  };
}

export async function fetchHintApi(
  lang: Language,
  current: string,
  target: string,
  solutionPath: string[]
): Promise<string | null> {
  const idx = solutionPath.indexOf(current);
  if (idx !== -1 && idx + 1 < solutionPath.length) {
    return solutionPath[idx + 1];
  }

  try {
    const res = await fetch(
      `/api/word/hint?lang=${encodeURIComponent(lang)}&current=${encodeURIComponent(current)}&target=${encodeURIComponent(target)}`
    );
    if (res.ok) {
      const data = (await res.json()) as { nextWord?: string | null };
      if (data.nextWord) return data.nextWord;
    }
  } catch {
    // Ignore
  }
  return null;
}

export interface SolvableCheckResult {
  solvable: boolean;
  steps: number;
  nextWord: string | null;
}

export async function checkSolvableApi(
  lang: Language,
  current: string,
  target: string
): Promise<SolvableCheckResult> {
  try {
    const res = await fetch(
      `/api/word/check-solvable?lang=${encodeURIComponent(lang)}&current=${encodeURIComponent(current)}&target=${encodeURIComponent(target)}`
    );
    if (res.ok) {
      return (await res.json()) as SolvableCheckResult;
    }
  } catch {
    // Ignore
  }
  return { solvable: false, steps: 0, nextWord: null };
}
