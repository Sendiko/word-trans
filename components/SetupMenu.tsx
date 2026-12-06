"use client";

import React from "react";
import {
  Language,
  WordLength,
  WORD_LENGTHS,
  PUZZLE_SETS,
  UI_COPY,
} from "@/lib/gameEngine";
import {
  ArrowDownIcon,
  CheckCircleIcon,
  HelpIcon,
  PlayArrowIcon,
  SwapVertIcon,
} from "./Icons";
import { LetterTiles } from "./LetterTiles";

interface SetupMenuProps {
  lang: Language;
  wordLength: WordLength;
  onSelectLang: (lang: Language) => void;
  onSelectLength: (len: WordLength) => void;
  onStart: () => void;
  onOpenRules: () => void;
}

export function SetupMenu({
  lang,
  wordLength,
  onSelectLang,
  onSelectLength,
  onStart,
  onOpenRules,
}: SetupMenuProps) {
  const copy = UI_COPY[lang];
  const activePreview = PUZZLE_SETS[lang][wordLength][0];

  return (
    <div className="min-h-screen w-full max-w-md lg:max-w-5xl mx-auto px-5 lg:px-8 py-6 lg:py-10 flex flex-col justify-between gap-6 lg:gap-10">
      <div className="flex flex-col gap-6 lg:gap-10">
        {/* Top Compact Bar */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 lg:gap-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-md bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border flex items-center justify-center shrink-0">
              <span className="font-mono text-sm lg:text-[22px] font-bold">R</span>
            </div>
            <div className="flex flex-col">
              <h1 className="font-display text-[30px] leading-[36px] tracking-[-0.5px] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.75px] font-extrabold text-light-on-surface">
                Rantai Kata
              </h1>
              <p className="hidden lg:block font-body text-[14px] leading-5 text-light-on-surface-variant">
                {copy.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRules}
            aria-label={copy.modalTitle}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
          >
            <HelpIcon className="w-5 h-5" />
          </button>
        </header>

        {/* Main Setup Grid: Single Column Mobile -> Two Column Desktop */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Live Sample Transition Showcase */}
          <section
            aria-label="Sample word transition"
            className="lg:col-span-5 flex flex-col gap-4"
          >
            <article className="w-full rounded-xl bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-4 lg:p-6 flex flex-col gap-4 lg:gap-6">
              <header className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-ink-border font-label text-[12px] leading-4 font-semibold">
                  {copy.badge}
                </span>
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                  {copy.meta}
                </span>
              </header>

              <div className="flex flex-col items-center justify-center gap-3 lg:gap-4 py-1 lg:py-4">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="hidden lg:block font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wide">
                    {copy.startWordLabel}
                  </span>
                  <LetterTiles word={activePreview.start} />
                </div>

                {/* Mobile Mid Indicator */}
                <div className="flex lg:hidden items-center gap-1.5 text-light-primary">
                  <ArrowDownIcon className="w-4 h-4" />
                  <span className="font-mono text-[14px] leading-5 font-bold text-light-on-surface-variant">
                    {activePreview.midHint}
                  </span>
                  <ArrowDownIcon className="w-4 h-4" />
                </div>

                {/* Desktop Mid Indicator Pill */}
                <div className="hidden lg:flex items-center gap-2 px-4 py-1 rounded-full bg-light-surface-container-low border-2 border-light-outline-variant">
                  <SwapVertIcon className="w-4 h-4 text-light-primary" />
                  <span className="font-mono text-[14px] leading-5 font-bold text-light-on-surface">
                    {activePreview.midHint}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  <span className="hidden lg:block font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wide">
                    {copy.targetWordLabel}
                  </span>
                  <LetterTiles word={activePreview.target} isGoal />
                </div>
              </div>

              <p className="hidden lg:block font-body text-[14px] leading-5 text-light-on-surface-variant text-center text-pretty">
                {copy.caption}
              </p>
            </article>
          </section>

          {/* Right Column: Language + Length Controls + Desktop CTA */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {/* Language Selector */}
            <div className="flex flex-col gap-2">
              <h2
                id="label-language"
                className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wide"
              >
                {copy.langLabel}
              </h2>

              <div
                role="tablist"
                aria-label="Language selection"
                className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border-2 border-light-ink-border gap-1"
              >
                {(
                  [
                    { id: "ind", label: "IND · Indonesia" },
                    { id: "eng", label: "ENG · English" },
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
                      className={`px-3 sm:px-4 py-2 rounded-full border-2 font-label text-[13px] sm:text-[14px] leading-5 font-semibold transition-colors duration-150 ease-out ${
                        active
                          ? "bg-light-primary text-light-on-primary border-light-ink-border"
                          : "bg-transparent text-light-on-surface-variant hover:text-light-on-surface border-transparent"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2x2 Word Length Cards (4 to 7 letters) */}
            <div className="flex flex-col gap-2">
              <h2
                id="label-length"
                className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase tracking-wide"
              >
                {copy.lengthLabel}
              </h2>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch">
                {WORD_LENGTHS.map((len) => {
                  const item = PUZZLE_SETS[lang][len][0];
                  const active = wordLength === len;
                  return (
                    <button
                      key={len}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectLength(len)}
                      className={`h-full text-left rounded-md border-2 border-b-4 p-4 lg:p-6 flex flex-col justify-between gap-2 transition-transform duration-75 ease-out active:translate-y-0.5 active:border-b-2 ${
                        active
                          ? "bg-light-surface-variant border-light-primary"
                          : "bg-light-surface-container-lowest border-light-ink-border hover:bg-light-surface-container-low"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
                          {len} {copy.unit}
                        </span>
                        {active && (
                          <CheckCircleIcon className="w-5 h-5 text-light-primary shrink-0" />
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <span
                          className={`font-mono text-[13px] sm:text-[14px] leading-5 font-bold ${
                            active
                              ? "text-light-primary"
                              : "text-light-on-surface"
                          }`}
                        >
                          {item.start} → {item.target}
                        </span>
                        <span className="font-body text-[13px] sm:text-[14px] leading-5 text-light-on-surface-variant">
                          {item.diff}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA (Desktop inside column, Mobile at bottom) */}
            <div className="hidden lg:block pt-2">
              <button
                type="button"
                onClick={onStart}
                className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                <PlayArrowIcon className="w-5 h-5" />
                <span className="font-label text-[15px] leading-5 font-semibold">
                  {copy.ctaPrefix}
                  {wordLength}
                  {copy.ctaSuffix}
                </span>
              </button>
            </div>
          </section>
        </main>
      </div>

      {/* Bottom Mobile CTA + Desktop Footer Note */}
      <footer className="pt-2">
        <button
          type="button"
          onClick={onStart}
          className="lg:hidden w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <PlayArrowIcon className="w-5 h-5" />
          <span className="font-label text-[15px] leading-5 font-semibold">
            {copy.ctaPrefix}
            {wordLength}
            {copy.ctaSuffix}
          </span>
        </button>

        <p className="hidden lg:block text-center font-body text-[14px] leading-5 text-light-on-surface-variant">
          {copy.footerNote}
        </p>
      </footer>
    </div>
  );
}
