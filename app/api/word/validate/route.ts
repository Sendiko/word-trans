import { NextResponse } from "next/server";

const validationCache = new Map<string, boolean>();

const IND_FALLBACK = new Set([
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

async function checkEnglishWord(word: string): Promise<{ valid: boolean; source: string }> {
  const lower = word.toLowerCase();

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lower)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (res.ok) {
      return { valid: true, source: "dictionaryapi" };
    }
  } catch {
    // Fall through to Datamuse
  }

  try {
    const dmRes = await fetch(
      `https://api.datamuse.com/words?sp=${encodeURIComponent(lower)}&max=1`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (dmRes.ok) {
      const items = (await dmRes.json()) as Array<{ word: string; score?: number }>;
      const match = items[0];
      if (match && match.word.toLowerCase() === lower) {
        return { valid: true, source: "datamuse" };
      }
      return { valid: false, source: "datamuse" };
    }
  } catch {
    // Ignore
  }

  return { valid: false, source: "unavailable" };
}

async function checkIndonesianWord(word: string): Promise<{ valid: boolean; source: string }> {
  const upper = word.toUpperCase();
  const lower = word.toLowerCase();

  if (IND_FALLBACK.has(upper)) {
    return { valid: true, source: "kbbi-curated" };
  }

  try {
    const res = await fetch(
      `https://id.wiktionary.org/w/api.php?action=query&titles=${encodeURIComponent(lower)}&format=json`,
      {
        headers: { "User-Agent": "RantaiKataGame/1.0" },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        query?: { pages?: Record<string, { pageid?: number; missing?: string }> };
      };
      const pages = data?.query?.pages;
      if (pages) {
        const exists = Object.keys(pages).some((id) => id !== "-1" && pages[id].missing === undefined);
        return { valid: exists, source: "wiktionary-id" };
      }
    }
  } catch {
    // Ignore network errors
  }

  return { valid: false, source: "wiktionary-id" };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawWord = (searchParams.get("word") ?? "").trim().toUpperCase();
  const lang = searchParams.get("lang") === "ind" ? "ind" : "eng";

  if (!/^[A-Z]{4,7}$/.test(rawWord)) {
    return NextResponse.json({ valid: false, error: "invalid_format" }, { status: 400 });
  }

  const cacheKey = `${lang}:${rawWord}`;
  if (validationCache.has(cacheKey)) {
    return NextResponse.json({
      valid: validationCache.get(cacheKey),
      source: "cache",
    });
  }

  const result =
    lang === "eng"
      ? await checkEnglishWord(rawWord)
      : await checkIndonesianWord(rawWord);

  if (result.source !== "unavailable") {
    validationCache.set(cacheKey, result.valid);
  }

  return NextResponse.json(result);
}
