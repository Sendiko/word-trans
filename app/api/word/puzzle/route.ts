import { NextResponse } from "next/server";

type WordLength = 4 | 5 | 6 | 7;

const ENG_POOL: Record<WordLength, string[]> = {
  4: ["PLAY", "THUS", "COLD", "WARM", "WORD", "GAME", "STAR", "MOON", "BOOK", "TIME", "FIRE", "WIND"],
  5: ["STONE", "MONEY", "HEART", "PEACE", "SHORE", "PLANE", "LIGHT", "NIGHT", "CLOUD", "BRAIN"],
  6: ["BRIGHT", "FLIGHT", "SPRING", "STRONG", "CHARGE", "CHANGE", "PLANET", "GARDEN", "SILVER"],
  7: ["RUNNING", "WALKING", "FALLING", "CALLING", "MARKING", "PARKING", "MORNING", "JOURNEY"],
};

const IND_POOL: Record<WordLength, string[]> = {
  4: [
    "KATA", "BUKU", "PAGI", "HARI", "MATA", "BOLA", "RASA", "KOTA", "GULA", "DUKA",
    "LAKU", "BARU", "BIRU", "JARI", "TARI", "KAIN", "LAIN", "NAMA", "SAMA", "KACA",
  ],
  5: [
    "BUBUR", "JALUR", "BARAT", "SURAT", "MARAH", "CERAH", "TANAH", "MALAM", "JALAN",
    "BULAN", "HUTAN", "KASIH", "PUTIH", "RUMAH", "SINAR", "PASAR", "PAGAR", "SEGAR",
  ],
  6: [
    "BARANG", "TERANG", "KARANG", "PERANG", "LENTAS", "RANTAS", "SERING", "KERING",
    "MIRING", "PIRING", "PELITA", "CERITA", "BERITA", "CAHAYA", "BAHAYA", "KERTAS",
  ],
  7: [
    "BERLAKU", "BERBUKU", "BERKATA", "BERMATA", "BERMAIN", "BERLAIN", "BERLARI",
    "BERSAMA", "BERBUAT", "SAHABAT", "KERABAT", "MELUKIS", "MENULIS", "MEMILIH",
  ],
};

interface DatamuseWord {
  word: string;
  tags?: string[];
}

function getFreq(item: DatamuseWord): number {
  const fTag = item.tags?.find((t) => t.startsWith("f:"));
  return fTag ? Number(fTag.slice(2)) : 0;
}

function pickTwoDistinct(words: string[]): [string, string] {
  const idxA = Math.floor(Math.random() * words.length);
  let idxB = Math.floor(Math.random() * words.length);
  while (idxB === idxA && words.length > 1) {
    idxB = Math.floor(Math.random() * words.length);
  }
  return [words[idxA], words[idxB]];
}

async function pickRandomEnglishPair(length: WordLength) {
  const pattern = "?".repeat(length);
  const res = await fetch(
    `https://api.datamuse.com/words?sp=${pattern}&md=f&max=250`,
    { signal: AbortSignal.timeout(4000) }
  );
  if (!res.ok) return null;

  const raw = (await res.json()) as DatamuseWord[];
  const candidates = raw
    .filter((w) => /^[a-z]+$/.test(w.word) && w.word.length === length && getFreq(w) >= 2)
    .map((w) => w.word.toUpperCase());

  if (candidates.length < 2) return null;
  const [start, target] = pickTwoDistinct(candidates);
  return { start, target, path: [], source: "datamuse-random" };
}

async function pickRandomIndonesianPair(length: WordLength) {
  const found = new Set<string>();
  try {
    const res = await fetch(
      `https://id.wiktionary.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=50&format=json`,
      {
        headers: { "User-Agent": "RantaiKataGame/1.0" },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        query?: { random?: Array<{ title: string }> };
      };
      for (const item of data.query?.random ?? []) {
        const clean = item.title.trim();
        if (/^[a-z]+$/.test(clean) && clean.length === length) {
          found.add(clean.toUpperCase());
        }
      }
    }
  } catch {
    // Fall back to IND_POOL
  }

  const pool = found.size >= 2 ? Array.from(found) : IND_POOL[length];
  const [start, target] = pickTwoDistinct(pool);
  return {
    start,
    target,
    path: [],
    source: found.size >= 2 ? "wiktionary-random" : "ind-pool-random",
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "ind" ? "ind" : "eng";
  const rawLen = Number(searchParams.get("length") ?? "4");
  const length: WordLength =
    rawLen === 5 || rawLen === 6 || rawLen === 7 ? rawLen : 4;

  if (lang === "eng") {
    try {
      const pair = await pickRandomEnglishPair(length);
      if (pair) return NextResponse.json(pair);
    } catch {
      // Fall back to ENG_POOL
    }
    const [start, target] = pickTwoDistinct(ENG_POOL[length]);
    return NextResponse.json({ start, target, path: [], source: "fallback-random" });
  }

  const indPair = await pickRandomIndonesianPair(length);
  return NextResponse.json(indPair);
}
