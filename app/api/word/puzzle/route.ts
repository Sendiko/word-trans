import { NextResponse } from "next/server";

type WordLength = 4 | 5 | 6 | 7;

const ENG_FALLBACK: Record<WordLength, Array<{ start: string; target: string; path: string[] }>> = {
  4: [
    { start: "PLAY", target: "THUS", path: ["PLAY", "SLAY", "SHAY", "SHAG", "SHUG", "THUG", "THUS"] },
    { start: "COLD", target: "WARM", path: ["COLD", "WOLD", "WORD", "WARD", "WARM"] },
    { start: "WORD", target: "GAME", path: ["WORD", "WARD", "WARE", "GARE", "GAME"] },
  ],
  5: [
    { start: "STONE", target: "MONEY", path: ["STONE", "SHONE", "PHONE"] },
    { start: "SHORE", target: "PLANE", path: ["SHORE", "SHARE", "SLARE", "SLANE", "PLANE"] },
  ],
  6: [
    { start: "BRIGHT", target: "FLIGHT", path: ["BRIGHT", "FRIGHT", "FLIGHT"] },
    { start: "SPRING", target: "STRONG", path: ["SPRING", "STRING", "STRONG"] },
  ],
  7: [
    { start: "RUNNING", target: "WALKING", path: ["RUNNING", "CUNNING", "CANNING", "CANTING", "CASTING", "CASKING", "CALKING", "WALKING"] },
    { start: "FALLING", target: "CALLING", path: ["FALLING", "CALLING"] },
  ],
};

const IND_PUZZLES: Record<WordLength, Array<{ start: string; target: string; path: string[] }>> = {
  4: [
    { start: "KATA", target: "BUKU", path: ["KATA", "BATA", "BATU", "BAKU", "BUKU"] },
    { start: "PAGI", target: "HARI", path: ["PAGI", "BAGI", "BARI", "HARI"] },
    { start: "MATA", target: "BOLA", path: ["MATA", "KATA", "KOTA", "KOLA", "BOLA"] },
  ],
  5: [
    { start: "BUBUR", target: "JALUR", path: ["BUBUR", "SUBUR", "SABUR", "SALUR", "JALUR"] },
    { start: "BARAT", target: "SURAT", path: ["BARAT", "SARAT", "SURAT"] },
    { start: "MARAH", target: "CERAH", path: ["MARAH", "MERAH", "CERAH"] },
  ],
  6: [
    { start: "BARANG", target: "TERANG", path: ["BARANG", "TARANG", "TERANG"] },
    { start: "KARANG", target: "PERANG", path: ["KARANG", "PARANG", "PERANG"] },
    { start: "LENTAS", target: "RANTAS", path: ["LENTAS", "PENTAS", "PANTAS", "RANTAS"] },
  ],
  7: [
    { start: "BERLAKU", target: "BERBUKU", path: ["BERLAKU", "BERBAKU", "BERBUKU"] },
    { start: "BERKATA", target: "BERMATA", path: ["BERKATA", "BERMATA"] },
    { start: "BERMAIN", target: "BERLAIN", path: ["BERMAIN", "BERLAIN"] },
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

async function generateEnglishRandomWalk(length: WordLength) {
  const pattern = "?".repeat(length);
  const seedRes = await fetch(
    `https://api.datamuse.com/words?sp=${pattern}&md=f&max=80`,
    { signal: AbortSignal.timeout(4000) }
  );
  if (!seedRes.ok) return null;

  const seedRaw = (await seedRes.json()) as DatamuseWord[];
  const candidates = seedRaw
    .filter((w) => /^[a-z]+$/.test(w.word) && w.word.length === length && getFreq(w) >= 2)
    .map((w) => w.word.toUpperCase());

  if (candidates.length === 0) return null;

  const start = candidates[Math.floor(Math.random() * candidates.length)];
  const path = [start];
  const visited = new Set<string>([start]);
  const targetHops = length <= 5 ? 4 : 3;

  for (let hop = 0; hop < targetHops; hop++) {
    const current = path[path.length - 1];
    const indices = Array.from({ length }, (_, idx) => idx).sort(() => Math.random() - 0.5);
    let nextWord: string | null = null;

    for (const pos of indices.slice(0, 3)) {
      const wildcard = `${current.slice(0, pos)}?${current.slice(pos + 1)}`.toLowerCase();
      const res = await fetch(
        `https://api.datamuse.com/words?sp=${wildcard}&md=f&max=25`,
        { signal: AbortSignal.timeout(3000) }
      );
      if (!res.ok) continue;
      const neighbors = ((await res.json()) as DatamuseWord[])
        .filter(
          (w) =>
            /^[a-z]+$/.test(w.word) &&
            w.word.length === length &&
            getFreq(w) >= 1.5 &&
            !visited.has(w.word.toUpperCase())
        )
        .map((w) => w.word.toUpperCase());

      if (neighbors.length > 0) {
        nextWord = neighbors[Math.floor(Math.random() * neighbors.length)];
        break;
      }
    }

    if (!nextWord) break;
    visited.add(nextWord);
    path.push(nextWord);
  }

  if (path.length < 3) return null;
  return {
    start: path[0],
    target: path[path.length - 1],
    path,
    source: "datamuse",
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
      const generated = await generateEnglishRandomWalk(length);
      if (generated) {
        return NextResponse.json(generated);
      }
    } catch {
      // Fall back to curated English puzzles
    }

    const fallbackList = ENG_FALLBACK[length];
    const picked = fallbackList[Math.floor(Math.random() * fallbackList.length)];
    return NextResponse.json({ ...picked, source: "fallback" });
  }

  const indList = IND_PUZZLES[length];
  const picked = indList[Math.floor(Math.random() * indList.length)];
  return NextResponse.json({ ...picked, source: "curated-ind" });
}
