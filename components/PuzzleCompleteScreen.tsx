"use client";

import React, { useState } from "react";
import { Language, WordLength, UI_COPY } from "@/lib/gameEngine";
import { PlayArrowIcon, ShareIcon, TrophyIcon, TuneIcon } from "./Icons";
import { LetterTiles } from "./LetterTiles";

interface PuzzleCompleteScreenProps {
  lang: Language;
  wordLength: WordLength;
  chain: string[];
  onSelectLang: (lang: Language) => void;
  onPlayNext: () => void;
  onSetup: () => void;
}

const COMPLETE_COPY = {
  eng: {
    badgeSolved: "Classic · Solved",
    title: "Puzzle Complete!",
    subtitle: (start: string, target: string, steps: number) =>
      `You bridged ${start} to ${target} in ${steps} calm ${steps === 1 ? "step" : "steps"}. No timers, just clean wordplay.`,
    subtitleMobile: (start: string, target: string, steps: number) =>
      `You bridged ${start} to ${target} in ${steps} calm ${steps === 1 ? "step" : "steps"}.`,
    stepsLbl: "Steps",
    stepsTakenLbl: "Steps Taken",
    lenLbl: "Letters",
    langLbl: "Language",
    recapTitle: "Your Word Chain",
    recapBadge: "Solved",
    recapCaption: "Highlighted tiles mark the single letter changed at each step.",
    nextLabel: "Play Next Puzzle",
    shareLabel: "Share",
    shareDesktopLabel: "Copy Share Grid",
    copiedLabel: "Copied!",
    setupLabel: "Setup",
    setupDesktopLabel: "Change Setup",
  },
  ind: {
    badgeSolved: "Klasik · Tuntas",
    title: "Teka-Teki Selesai!",
    subtitle: (start: string, target: string, steps: number) =>
      `Kamu menghubungkan ${start} ke ${target} dalam ${steps} langkah santai tanpa batas waktu.`,
    subtitleMobile: (start: string, target: string, steps: number) =>
      `Kamu menghubungkan ${start} ke ${target} dalam ${steps} langkah.`,
    stepsLbl: "Langkah",
    stepsTakenLbl: "Jumlah Langkah",
    lenLbl: "Huruf",
    langLbl: "Bahasa",
    recapTitle: "Rantai Katamu",
    recapBadge: "Tuntas",
    recapCaption: "Kotak berwarna menandai satu huruf yang berubah di setiap langkah.",
    nextLabel: "Main Berikutnya",
    shareLabel: "Bagikan",
    shareDesktopLabel: "Salin Hasil",
    copiedLabel: "Tersalin!",
    setupLabel: "Pengaturan",
    setupDesktopLabel: "Ubah Pengaturan",
  },
} as const;

function buildShareText(
  lang: Language,
  chain: string[],
  steps: number
): string {
  const start = chain[0] ?? "";
  const target = chain[chain.length - 1] ?? "";
  const rows = chain.map((word, idx) => {
    const prev = idx > 0 ? chain[idx - 1] : null;
    const isGoal = idx === chain.length - 1;
    return word
      .split("")
      .map((ch, i) => {
        if (isGoal) return "🟨";
        if (prev && prev[i] !== ch) return "🟧";
        return "⬜";
      })
      .join("");
  });

  const header =
    lang === "ind"
      ? `Rantai Kata (${lang.toUpperCase()}) · ${start} → ${target} (${steps} langkah)`
      : `Rantai Kata (${lang.toUpperCase()}) · ${start} → ${target} (${steps} steps)`;

  return `${header}\n${rows.join("\n")}`;
}

export function PuzzleCompleteScreen({
  lang,
  wordLength,
  chain,
  onSelectLang,
  onPlayNext,
  onSetup,
}: PuzzleCompleteScreenProps) {
  const [copied, setCopied] = useState(false);
  const c = COMPLETE_COPY[lang];
  const baseCopy = UI_COPY[lang];

  const start = chain[0] ?? "";
  const target = chain[chain.length - 1] ?? "";
  const steps = Math.max(0, chain.length - 1);

  async function handleShare() {
    const text = buildShareText(lang, chain, steps);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="min-h-screen w-full max-w-md lg:max-w-5xl mx-auto px-5 lg:px-8 py-6 lg:py-10 flex flex-col justify-between gap-6 lg:gap-10">
      <div className="flex flex-col gap-6 lg:gap-10">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-2 lg:gap-4">
          <div className="flex items-center gap-2 lg:gap-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-md bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border flex items-center justify-center shrink-0">
              <span className="font-mono text-[14px] lg:text-[22px] font-bold">
                R
              </span>
            </div>
            <span className="font-headline text-[22px] leading-7 lg:text-[28px] lg:leading-[34px] font-bold text-light-on-surface">
              Rantai Kata
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Language selection"
            className="inline-grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border-2 border-light-ink-border gap-1"
          >
            {(
              [
                { id: "ind", short: "IND", full: "IND · Indonesia" },
                { id: "eng", short: "ENG", full: "ENG · English" },
              ] as const
            ).map((tab) => {
              const active = lang === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectLang(tab.id)}
                  className={`px-2.5 lg:px-4 py-1 rounded-full border-2 font-label text-[12px] leading-4 font-semibold transition-colors duration-150 ease-out ${
                    active
                      ? "bg-light-primary text-light-on-primary border-light-ink-border"
                      : "bg-transparent text-light-on-surface-variant hover:text-light-on-surface border-transparent"
                  }`}
                >
                  <span className="lg:hidden">{tab.short}</span>
                  <span className="hidden lg:inline">{tab.full}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Celebration Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Column: Celebration + Stats + Desktop Actions */}
          <section className="lg:col-span-6 flex flex-col gap-6">
            {/* Mobile Celebration Hero */}
            <div className="flex lg:hidden flex-col items-center text-center gap-2">
              <div className="w-16 h-16 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-b-4 border-light-ink-border flex items-center justify-center">
                <TrophyIcon className="w-7 h-7" />
              </div>
              <h1 className="font-display text-[30px] leading-[36px] tracking-[-0.5px] font-extrabold text-light-on-surface text-balance">
                {c.title}
              </h1>
              <p className="font-body text-[14px] leading-5 text-light-on-surface-variant text-pretty">
                {c.subtitleMobile(start, target, steps)}
              </p>
            </div>

            {/* Desktop Celebration Hero */}
            <div className="hidden lg:flex flex-col items-start gap-4">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-ink-border">
                <TrophyIcon className="w-4 h-4" />
                <span className="font-label text-[12px] leading-4 font-semibold uppercase">
                  {c.badgeSolved}
                </span>
              </div>
              <h1 className="font-display text-[40px] leading-[46px] tracking-[-0.75px] font-extrabold text-light-on-surface text-balance">
                {c.title}
              </h1>
              <p className="font-body text-[16px] leading-6 text-light-on-surface-variant text-pretty max-w-prose">
                {c.subtitle(start, target, steps)}
              </p>
            </div>

            {/* 3-Column Summary Stats */}
            <div
              aria-label="Puzzle summary"
              className="grid grid-cols-3 gap-2 lg:gap-4 items-stretch"
            >
              <div className="h-full rounded-md bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-2.5 lg:p-4 flex flex-col items-center lg:items-start justify-center gap-1 text-center lg:text-left">
                <span className="font-mono text-[22px] leading-7 lg:text-[28px] lg:leading-[34px] font-bold text-light-primary tabular-nums">
                  {steps}
                </span>
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                  <span className="lg:hidden">{c.stepsLbl}</span>
                  <span className="hidden lg:inline">{c.stepsTakenLbl}</span>
                </span>
              </div>

              <div className="h-full rounded-md bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-2.5 lg:p-4 flex flex-col items-center lg:items-start justify-center gap-1 text-center lg:text-left">
                <span className="font-mono text-[22px] leading-7 lg:text-[28px] lg:leading-[34px] font-bold text-light-on-surface tabular-nums">
                  {wordLength}
                </span>
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                  {c.lenLbl}
                </span>
              </div>

              <div className="h-full rounded-md bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-2.5 lg:p-4 flex flex-col items-center lg:items-start justify-center gap-1 text-center lg:text-left">
                <span className="font-mono text-[22px] leading-7 lg:text-[28px] lg:leading-[34px] font-bold text-light-on-surface">
                  {lang.toUpperCase()}
                </span>
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                  {c.langLbl}
                </span>
              </div>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden lg:flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={onPlayNext}
                className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out"
              >
                <PlayArrowIcon className="w-5 h-5" />
                <span className="font-label text-[14px] leading-5 font-semibold">
                  {c.nextLabel}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-b-4 border-light-ink-border hover:opacity-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out"
                >
                  <ShareIcon className="w-4 h-4" />
                  <span className="font-label text-[14px] leading-5 font-semibold">
                    {copied ? c.copiedLabel : c.shareDesktopLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onSetup}
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out"
                >
                  <TuneIcon className="w-4 h-4" />
                  <span className="font-label text-[14px] leading-5 font-semibold">
                    {c.setupDesktopLabel}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Right Column: Completed Word Ladder Recap */}
          <section aria-label="Completed word chain" className="lg:col-span-6">
            <article className="w-full rounded-xl bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-4 lg:p-8 flex flex-col gap-4 lg:gap-6">
              <header className="flex items-center justify-between gap-2 lg:pb-4 lg:border-b-2 lg:border-light-outline-variant">
                <h2 className="font-headline text-[16px] lg:text-[18px] leading-6 font-semibold text-light-on-surface">
                  {c.recapTitle}
                </h2>
                <span className="lg:hidden px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-ink-border font-label text-[12px] leading-4 font-semibold">
                  {c.recapBadge}
                </span>
                <span className="hidden lg:inline font-mono text-[14px] leading-5 font-bold text-light-on-surface-variant">
                  {start} → {target}
                </span>
              </header>

              <div className="flex flex-col items-center gap-1.5 lg:gap-2 py-1 max-h-[360px] overflow-y-auto">
                {chain.map((word, idx) => (
                  <LetterTiles
                    key={`${idx}-${word}`}
                    word={word}
                    prevWord={idx > 0 ? chain[idx - 1] : null}
                    isGoal={idx === chain.length - 1}
                  />
                ))}
              </div>

              <p className="hidden lg:block font-body text-[14px] leading-5 text-light-on-surface-variant text-center">
                {c.recapCaption}
              </p>
            </article>
          </section>
        </main>
      </div>

      {/* Mobile Action Stack + Desktop Footer */}
      <footer>
        <div className="flex lg:hidden flex-col gap-2">
          <button
            type="button"
            onClick={onPlayNext}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out"
          >
            <PlayArrowIcon className="w-5 h-5" />
            <span className="font-label text-[14px] leading-5 font-semibold">
              {c.nextLabel}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-b-4 border-light-ink-border hover:opacity-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out"
            >
              <ShareIcon className="w-4 h-4" />
              <span className="font-label text-[14px] leading-5 font-semibold">
                {copied ? c.copiedLabel : c.shareLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={onSetup}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out"
            >
              <TuneIcon className="w-4 h-4" />
              <span className="font-label text-[14px] leading-5 font-semibold">
                {c.setupLabel}
              </span>
            </button>
          </div>
        </div>

        <p className="hidden lg:block text-center font-body text-[14px] leading-5 text-light-on-surface-variant">
          {baseCopy.footerNote}
        </p>
      </footer>
    </div>
  );
}
