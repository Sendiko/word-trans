import { NextResponse } from "next/server";

interface DatamuseWord {
  word: string;
  tags?: string[];
}

function getFreq(item: DatamuseWord): number {
  const fTag = item.tags?.find((t) => t.startsWith("f:"));
  return fTag ? Number(fTag.slice(2)) : 0;
}

function hammingDistance(a: string, b: string): number {
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
}

const neighborCache = new Map<string, string[]>();

async function getEnglishNeighbors(word: string): Promise<string[]> {
  if (neighborCache.has(word)) return neighborCache.get(word)!;

  const queries = Array.from({ length: word.length }, (_, pos) => {
    const wildcard = `${word.slice(0, pos)}?${word.slice(pos + 1)}`.toLowerCase();
    return fetch(`https://api.datamuse.com/words?sp=${wildcard}&md=f&max=30`, {
      signal: AbortSignal.timeout(3000),
    })
      .then((r) => (r.ok ? (r.json() as Promise<DatamuseWord[]>) : []))
      .catch(() => [] as DatamuseWord[]);
  });

  const results = await Promise.all(queries);
  const neighbors = Array.from(
    new Set(
      results
        .flat()
        .filter(
          (item) =>
            /^[a-z]+$/.test(item.word) &&
            item.word.length === word.length &&
            getFreq(item) >= 0.5 &&
            item.word.toUpperCase() !== word
        )
        .map((item) => item.word.toUpperCase())
    )
  );

  neighborCache.set(word, neighbors);
  return neighbors;
}

function reconstructMeetPath(
  meetWord: string,
  parentA: Map<string, string | null>,
  parentB: Map<string, string | null>
): string[] {
  const left: string[] = [];
  let cur: string | null | undefined = meetWord;
  while (cur) {
    left.unshift(cur);
    cur = parentA.get(cur) ?? null;
  }

  const right: string[] = [];
  let curB: string | null | undefined = parentB.get(meetWord) ?? null;
  while (curB) {
    right.push(curB);
    curB = parentB.get(curB) ?? null;
  }

  return [...left, ...right];
}

async function checkEnglishSolvable(start: string, target: string) {
  if (start === target) return { solvable: true, path: [start] };
  if (hammingDistance(start, target) === 1) {
    return { solvable: true, path: [start, target] };
  }

  const parentA = new Map<string, string | null>([[start, null]]);
  const parentB = new Map<string, string | null>([[target, null]]);
  let frontierA = [start];
  let frontierB = [target];

  const MAX_EXPANSIONS = 36;
  let expansions = 0;

  while (frontierA.length > 0 && frontierB.length > 0 && expansions < MAX_EXPANSIONS) {
    const expandA = frontierA.length <= frontierB.length;
    const currentFrontier = expandA ? frontierA : frontierB;
    const currentParents = expandA ? parentA : parentB;
    const otherParents = expandA ? parentB : parentA;

    // Sort frontier by closeness to the opposite end for faster convergence
    const anchor = expandA ? target : start;
    const batch = [...currentFrontier]
      .sort((a, b) => hammingDistance(a, anchor) - hammingDistance(b, anchor))
      .slice(0, 6);

    const nextFrontier: string[] = [];
    const neighborLists = await Promise.all(batch.map((w) => getEnglishNeighbors(w)));
    expansions += batch.length;

    for (let idx = 0; idx < batch.length; idx++) {
      const word = batch[idx];
      for (const nxt of neighborLists[idx]) {
        if (!currentParents.has(nxt)) {
          currentParents.set(nxt, word);
          if (otherParents.has(nxt)) {
            const path = reconstructMeetPath(nxt, parentA, parentB);
            return { solvable: true, path };
          }
          nextFrontier.push(nxt);
        }
      }
    }

    if (expandA) frontierA = nextFrontier;
    else frontierB = nextFrontier;
  }

  return { solvable: false, path: [] as string[] };
}

const IND_WORDS = new Set([
  "KATA", "BATA", "BATU", "BAKU", "BUKU", "RATA", "RATU", "SATU", "SATE", "MATA", "MATI", "MAJU", "BAJU",
  "LAKU", "PAKU", "SAKU", "TAHU", "BAHU", "BARU", "BIRU", "TIRU", "GURU", "BURU", "BULU", "HULU",
  "KAKU", "PITA", "KITA", "CITA", "RASA", "MASA", "BASA", "BISA", "DESA", "RUSA", "LUSA",
  "JARI", "HARI", "MARI", "SARI", "TARI", "LARI", "KARI", "DARI", "CARI", "BARI", "PAGI", "BAGI", "LAGI",
  "RAGI", "APIK", "BAIK", "NAIK", "KAIN", "LAIN", "MAIN", "KOTA", "NOTA", "ROTA", "BOLA",
  "POLA", "KOLA", "GULA", "MULA", "PULA", "DUKA", "LUKA", "MUKA", "SUKA", "BUKA", "NAMA",
  "LAMA", "SAMA", "RAMA", "HAMA", "DANA", "MANA", "SANA", "KACA", "BACA",
  "BUBUR", "SUBUR", "SABUR", "SALUR", "JALUR", "PALUR", "TALUR", "TABUR", "LABUR", "KABUR", "KUBUR", "BUBAR",
  "BARAT", "BERAT", "SERAT", "SURAT", "KARAT", "DARAT", "SARAT", "LARAT",
  "MARAH", "DARAH", "PARAH", "SARAH", "SURAH", "MURAH", "CURAH", "LURAH",
  "MERAH", "CERAH", "SERAH", "PERAH", "TANAH", "PANAH", "RANAH",
  "MALAM", "SALAM", "KALAM", "DALAM", "JALAN", "BULAN", "HUTAN",
  "KASIH", "MASIH", "PUTIH", "PATIH", "LATIH", "RUMAH", "RAMAH", "LEMAH", "SUDAH", "MUDAH",
  "BESAR", "BENAR", "BINAR", "SINAR", "PASAR", "KASAR", "DASAR",
  "BAKAR", "PAKAR", "TAKAR", "PAGAR", "SEGAR", "TEGAR",
  "BARANG", "KARANG", "PARANG", "SARANG", "TARANG", "LARANG", "JARANG", "GARANG",
  "TERANG", "SERANG", "PERANG", "KERANG", "LENTAS", "PENTAS", "PANTAS", "RANTAS",
  "BERLAKU", "BERBAKU", "BERBUKU", "BERKATA", "BERBATA", "BERMATA", "BERMAIN", "BERKAIN", "BERLAIN",
]);

function checkIndonesianSolvable(start: string, target: string) {
  if (hammingDistance(start, target) === 1) {
    return { solvable: true, path: [start, target] };
  }
  const pool = new Set(IND_WORDS);
  pool.add(start);
  pool.add(target);

  const queue: string[][] = [[start]];
  const visited = new Set<string>([start]);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  while (queue.length > 0) {
    const path = queue.shift()!;
    const cur = path[path.length - 1];
    for (let i = 0; i < cur.length; i++) {
      for (let c = 0; c < alphabet.length; c++) {
        const ch = alphabet[c];
        if (ch === cur[i]) continue;
        const nxt = cur.slice(0, i) + ch + cur.slice(i + 1);
        if (pool.has(nxt) && !visited.has(nxt)) {
          const nextPath = [...path, nxt];
          if (nxt === target) return { solvable: true, path: nextPath };
          visited.add(nxt);
          queue.push(nextPath);
        }
      }
    }
  }
  return { solvable: false, path: [] as string[] };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "ind" ? "ind" : "eng";
  const current = (searchParams.get("current") ?? "").trim().toUpperCase();
  const target = (searchParams.get("target") ?? "").trim().toUpperCase();

  if (!/^[A-Z]{4,7}$/.test(current) || current.length !== target.length) {
    return NextResponse.json({ solvable: false, error: "invalid_input" }, { status: 400 });
  }

  const result =
    lang === "eng"
      ? await checkEnglishSolvable(current, target)
      : checkIndonesianSolvable(current, target);

  return NextResponse.json({
    solvable: result.solvable,
    steps: result.path.length > 0 ? result.path.length - 1 : 0,
    nextWord: result.path.length > 1 ? result.path[1] : null,
  });
}
