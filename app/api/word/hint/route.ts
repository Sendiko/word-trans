import { NextResponse } from "next/server";

interface DatamuseWord {
  word: string;
  tags?: string[];
}

function hammingDistance(a: string, b: string): number {
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "ind" ? "ind" : "eng";
  const current = (searchParams.get("current") ?? "").trim().toUpperCase();
  const target = (searchParams.get("target") ?? "").trim().toUpperCase();

  if (!/^[A-Z]{4,7}$/.test(current) || current.length !== target.length) {
    return NextResponse.json({ nextWord: null }, { status: 400 });
  }

  if (hammingDistance(current, target) === 1) {
    return NextResponse.json({ nextWord: target });
  }

  if (lang === "eng") {
    try {
      const queries = Array.from({ length: current.length }, (_, pos) => {
        const wildcard = `${current.slice(0, pos)}?${current.slice(pos + 1)}`.toLowerCase();
        return fetch(`https://api.datamuse.com/words?sp=${wildcard}&md=f&max=25`, {
          signal: AbortSignal.timeout(3500),
        }).then((r) => (r.ok ? (r.json() as Promise<DatamuseWord[]>) : []));
      });

      const results = await Promise.all(queries);
      const currentDist = hammingDistance(current, target);
      const candidates = results
        .flat()
        .filter((item) => /^[a-z]+$/.test(item.word) && item.word.length === current.length)
        .map((item) => item.word.toUpperCase())
        .filter((w) => w !== current);

      const unique = Array.from(new Set(candidates));
      unique.sort((a, b) => hammingDistance(a, target) - hammingDistance(b, target));

      const better = unique.find((w) => hammingDistance(w, target) < currentDist);
      if (better) {
        return NextResponse.json({ nextWord: better });
      }
      if (unique[0]) {
        return NextResponse.json({ nextWord: unique[0] });
      }
    } catch {
      // Fall through
    }
  }

  return NextResponse.json({ nextWord: null });
}
