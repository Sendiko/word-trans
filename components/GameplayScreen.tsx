"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Language,
  WordLength,
  WORD_LENGTHS,
  PUZZLE_SETS,
  LivePuzzle,
  UI_COPY,
  diffCount,
  validateWordApi,
  fetchRandomPuzzle,
  fetchHintApi,
  checkSolvableApi,
} from "@/lib/gameEngine";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  FlagIcon,
  HelpIcon,
  LightbulbIcon,
  RefreshIcon,
  ShuffleIcon,
  UndoIcon,
} from "./Icons";
import { LetterTiles } from "./LetterTiles";

interface GameplayScreenProps {
  lang: Language;
  wordLength: WordLength;
  puzzleIndex: number;
  onBack: () => void;
  onSelectLang: (lang: Language) => void;
  onSelectLength: (len: WordLength) => void;
  onNextPuzzle: () => void;
  onComplete: (completedChain: string[]) => void;
  onOpenRules: () => void;
}

export function GameplayScreen({
  lang,
  wordLength,
  puzzleIndex,
  onBack,
  onSelectLang,
  onSelectLength,
  onNextPuzzle,
  onComplete,
  onOpenRules,
}: GameplayScreenProps) {
  const copy = UI_COPY[lang];
  const fallbackPreview = PUZZLE_SETS[lang][wordLength][0];

  const [puzzle, setPuzzle] = useState<LivePuzzle>({
    start: fallbackPreview.start,
    target: fallbackPreview.target,
    path: [fallbackPreview.start, fallbackPreview.target],
  });
  const [loadingPuzzle, setLoadingPuzzle] = useState(true);
  const [chain, setChain] = useState<string[]>([fallbackPreview.start]);
  const [inputVal, setInputVal] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [isCheckingSolvable, setIsCheckingSolvable] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [hintText, setHintText] = useState<string | null>(null);
  const [solvableNotice, setSolvableNotice] = useState<{
    solvable: boolean;
    text: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingPuzzle(true);
      setFeedback(null);
      setHintText(null);
      setSolvableNotice(null);
      setInputVal("");
      const next = await fetchRandomPuzzle(lang, wordLength);
      if (!cancelled) {
        setPuzzle(next);
        setChain([next.start]);
        setLoadingPuzzle(false);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [lang, wordLength, puzzleIndex]);

  const lastWord = chain[chain.length - 1];
  const isSolved = !loadingPuzzle && lastWord === puzzle.target;
  const stepsCount = Math.max(0, chain.length - 1);

  function focusInput() {
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSolved || isChecking || loadingPuzzle) return;

    const nextWord = inputVal.trim().toUpperCase();
    if (nextWord.length !== wordLength) {
      setFeedback({ type: "error", text: copy.errLength(wordLength) });
      focusInput();
      return;
    }
    if (diffCount(lastWord, nextWord) !== 1) {
      setFeedback({ type: "error", text: copy.errOneLetter });
      focusInput();
      return;
    }
    if (chain.includes(nextWord)) {
      setFeedback({ type: "error", text: copy.errDuplicate });
      focusInput();
      return;
    }

    setIsChecking(true);
    setFeedback(null);
    const valid =
      nextWord === puzzle.target || (await validateWordApi(lang, nextWord));
    setIsChecking(false);

    if (!valid) {
      setFeedback({ type: "error", text: copy.errNotInDict });
      focusInput();
      return;
    }

    const updated = [...chain, nextWord];
    setChain(updated);
    setInputVal("");
    setHintText(null);
    setSolvableNotice(null);

    if (nextWord === puzzle.target) {
      setFeedback({ type: "success", text: copy.solvedMsg });
      setTimeout(() => {
        onComplete(updated);
      }, 350);
    } else {
      setFeedback(null);
      focusInput();
    }
  }

  function handleUndo() {
    if (chain.length <= 1 || loadingPuzzle) return;
    setChain((prev) => prev.slice(0, -1));
    setFeedback(null);
    setHintText(null);
    setSolvableNotice(null);
    inputRef.current?.focus();
  }

  function handleReset() {
    if (loadingPuzzle) return;
    setChain([puzzle.start]);
    setInputVal("");
    setFeedback(null);
    setHintText(null);
    setSolvableNotice(null);
    inputRef.current?.focus();
  }

  async function handleHint() {
    if (isSolved || isHintLoading || loadingPuzzle) return;
    setIsHintLoading(true);
    const suggestion = await fetchHintApi(
      lang,
      lastWord,
      puzzle.target,
      puzzle.path
    );
    setIsHintLoading(false);

    if (suggestion) {
      setHintText(`${copy.hintPrefix} ${suggestion}`);
    } else {
      setHintText(copy.hintFallback);
    }
  }

  async function handleReportUnsolvable() {
    if (isSolved || isCheckingSolvable || loadingPuzzle) return;
    setIsCheckingSolvable(true);
    setSolvableNotice(null);
    const result = await checkSolvableApi(lang, lastWord, puzzle.target);
    setIsCheckingSolvable(false);

    if (result.solvable) {
      setSolvableNotice({
        solvable: true,
        text: copy.actuallySolvableMsg(result.steps, result.nextWord),
      });
    } else {
      setSolvableNotice({
        solvable: false,
        text: copy.confirmedUnsolvableMsg,
      });
    }
  }

  return (
    <div className="min-h-screen w-full max-w-md lg:max-w-5xl mx-auto px-5 lg:px-8 py-6 lg:py-8 flex flex-col justify-between lg:justify-start gap-4 lg:gap-8">
      <div className="flex flex-col gap-4 lg:gap-8">
        {/* Top Header */}
        <header className="flex items-center justify-between gap-2 lg:gap-4">
          <div className="flex items-center gap-2 lg:gap-4">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to setup menu"
              className="inline-flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
            >
              <ArrowBackIcon className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex w-10 h-10 rounded-md bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border items-center justify-center shrink-0">
                <span className="font-mono text-[14px] font-bold">R</span>
              </div>
              <h1 className="font-headline text-[22px] leading-7 lg:text-[28px] lg:leading-[34px] font-bold text-light-on-surface">
                Rantai Kata
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 lg:gap-2">
            {/* Desktop Language Toggle */}
            <div
              role="tablist"
              aria-label="Language selection"
              className="hidden lg:inline-grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border-2 border-light-ink-border gap-1"
            >
              {(["ind", "eng"] as const).map((id) => {
                const active = lang === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => onSelectLang(id)}
                    className={`px-3 py-1 rounded-full border-2 font-label text-[12px] leading-4 font-semibold uppercase transition-colors duration-150 ease-out ${
                      active
                        ? "bg-light-primary text-light-on-primary border-light-ink-border"
                        : "bg-transparent text-light-on-surface-variant hover:text-light-on-surface border-transparent"
                    }`}
                  >
                    {id.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {/* Step Counter Pill */}
            <div className="inline-flex items-center gap-1.5 px-2.5 lg:px-4 py-1 lg:py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-ink-border">
              <span className="font-label text-[12px] leading-4 font-semibold">
                {copy.stepsLabel}
              </span>
              <span className="font-mono text-[14px] leading-5 font-bold tabular-nums">
                {stepsCount}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenRules}
              aria-label={copy.modalTitle}
              className="inline-flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 shrink-0"
            >
              <HelpIcon className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Mobile-only Compact Language + Word Length Strip */}
        <section
          aria-label="Puzzle settings"
          className="flex lg:hidden items-center justify-between gap-2"
        >
          <div
            role="tablist"
            aria-label="Language selection"
            className="inline-grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border-2 border-light-ink-border gap-1"
          >
            {(["ind", "eng"] as const).map((id) => {
              const active = lang === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectLang(id)}
                  className={`px-2.5 py-1 rounded-full border-2 font-label text-[12px] leading-4 font-semibold uppercase transition-colors duration-150 ease-out ${
                    active
                      ? "bg-light-primary text-light-on-primary border-light-ink-border"
                      : "bg-transparent text-light-on-surface-variant border-transparent"
                  }`}
                >
                  {id.toUpperCase()}
                </button>
              );
            })}
          </div>

          <div className="inline-grid grid-cols-4 gap-1">
            {WORD_LENGTHS.map((len) => {
              const active = wordLength === len;
              return (
                <button
                  key={len}
                  type="button"
                  onClick={() => onSelectLength(len)}
                  className={`w-9 h-9 rounded-sm border-2 border-b-4 font-mono text-[14px] font-bold transition-transform duration-75 active:translate-y-0.5 active:border-b-2 ${
                    active
                      ? "bg-light-surface-variant text-light-primary border-light-primary"
                      : "bg-light-surface-container-low text-light-on-surface border-light-ink-border"
                  }`}
                >
                  {len}
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Gameplay Workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
          {/* Left Column: Word Transition Ladder */}
          <section
            aria-label="Word transition ladder"
            className="lg:col-span-7 flex flex-col gap-4"
          >
            <article className="w-full rounded-xl bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-4 lg:p-6 flex flex-col gap-4 lg:gap-6">
              {/* Goal Strip */}
              <header className="flex items-center justify-between gap-2 pb-3 lg:pb-4 border-b-2 border-light-outline-variant">
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase">
                    {copy.targetLabel}
                  </span>
                  <span className="font-mono text-[13px] sm:text-[14px] leading-5 font-bold text-light-on-surface">
                    {loadingPuzzle ? "..." : `${puzzle.start} → ${puzzle.target}`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant border-2 border-light-outline-variant font-label text-[12px] leading-4 font-semibold">
                    {wordLength} {copy.unitShort}
                  </span>
                  {!isSolved && (
                    <button
                      type="button"
                      onClick={handleReportUnsolvable}
                      disabled={loadingPuzzle || isCheckingSolvable}
                      title={copy.unsolvableLabel}
                      aria-label={copy.unsolvableLabel}
                      className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant border-2 border-light-outline-variant hover:border-light-primary hover:text-light-primary font-label text-[12px] leading-4 font-semibold disabled:opacity-50"
                    >
                      <FlagIcon className="w-3.5 h-3.5" />
                      <span>
                        {isCheckingSolvable ? "..." : copy.unsolvableShortLabel}
                      </span>
                    </button>
                  )}
                </div>
              </header>

              {/* Word Chain Steps */}
              <div className="flex flex-col items-center gap-2 max-h-[340px] lg:max-h-[400px] overflow-y-auto py-1">
                {loadingPuzzle ? (
                  <p className="py-8 font-body text-[14px] text-light-on-surface-variant">
                    {copy.loadingPuzzleLabel}
                  </p>
                ) : (
                  chain.map((word, idx) => (
                    <LetterTiles
                      key={`${idx}-${word}`}
                      word={word}
                      prevWord={idx > 0 ? chain[idx - 1] : null}
                      isGoal={word === puzzle.target}
                    />
                  ))
                )}
              </div>

              {/* Next Word Input Row */}
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-2 pt-3 border-t-2 border-light-outline-variant"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <label
                    htmlFor="word-input"
                    className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase"
                  >
                    {copy.inputLabel}
                  </label>
                  {feedback && (
                    <span
                      role="status"
                      className={`font-body text-[13px] leading-5 font-semibold ${
                        feedback.type === "success"
                          ? "text-success"
                          : "text-light-error"
                      }`}
                    >
                      {feedback.text}
                    </span>
                  )}
                </div>

                {!isSolved ? (
                  <div className="flex items-center gap-2">
                    <input
                      ref={inputRef}
                      id="word-input"
                      type="text"
                      value={inputVal}
                      disabled={loadingPuzzle}
                      readOnly={isChecking}
                      onChange={(e) => {
                        setInputVal(e.target.value.replace(/[^a-zA-Z]/g, ""));
                        if (feedback?.type === "error") setFeedback(null);
                      }}
                      maxLength={wordLength}
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder={copy.placeholder}
                      className="flex-1 min-w-0 rounded-full bg-light-surface-container-low text-light-on-surface border-2 border-light-ink-border px-4 lg:px-6 py-2 lg:py-2.5 font-mono text-[18px] lg:text-[22px] font-bold uppercase tracking-widest focus:outline-none focus:border-light-primary disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={loadingPuzzle || isChecking}
                      className="inline-flex items-center justify-center gap-1.5 px-4 lg:px-6 py-2.5 lg:py-3.5 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 shrink-0"
                    >
                      <span className="font-label text-[14px] leading-5 font-semibold lg:hidden">
                        {isChecking ? copy.checkingLabel : copy.submitShortLabel}
                      </span>
                      <span className="hidden lg:inline font-label text-[14px] leading-5 font-semibold">
                        {isChecking ? copy.checkingLabel : copy.submitLabel}
                      </span>
                      {!isChecking && <ArrowForwardIcon className="w-4 h-4" />}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 p-3 rounded-md bg-light-secondary-container/30 border-2 border-success">
                    <span className="font-body text-[14px] font-semibold text-success">
                      {copy.solvedMsg}
                    </span>
                    <button
                      type="button"
                      onClick={onNextPuzzle}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 font-label text-[13px] font-semibold shrink-0"
                    >
                      <ShuffleIcon className="w-4 h-4" />
                      {copy.newPuzzleLabel}
                    </button>
                  </div>
                )}
              </form>

              {/* Target Word Anchor */}
              {!isSolved && !loadingPuzzle && (
                <div className="flex flex-col items-center gap-1.5 pt-1">
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant uppercase">
                    {copy.goalCaption}
                  </span>
                  <LetterTiles word={puzzle.target} isGoal />
                </div>
              )}
            </article>
          </section>

          {/* Desktop Right Column: Word Length Switcher & Puzzle Controls */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col gap-6">
            <article className="w-full rounded-xl bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-6 flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
                  {copy.lengthTitle}
                </h2>
                <span className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                  {copy.lengthHint}
                </span>
              </header>

              <div className="grid grid-cols-4 gap-2">
                {WORD_LENGTHS.map((len) => {
                  const active = wordLength === len;
                  return (
                    <button
                      key={len}
                      type="button"
                      onClick={() => onSelectLength(len)}
                      className={`py-2 rounded-md border-2 border-b-4 font-mono text-[14px] font-bold transition-transform duration-75 active:translate-y-0.5 active:border-b-2 ${
                        active
                          ? "bg-light-surface-variant text-light-primary border-light-primary"
                          : "bg-light-surface-container-low text-light-on-surface border-light-ink-border hover:bg-light-surface-container"
                      }`}
                    >
                      {len}
                    </button>
                  );
                })}
              </div>
            </article>

            <article className="w-full rounded-xl bg-light-surface-container-lowest border-2 border-b-4 border-light-ink-border p-6 flex flex-col gap-4">
              <header className="flex flex-col gap-1">
                <h2 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
                  {copy.controlsTitle}
                </h2>
                <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                  {copy.controlsDesc}
                </p>
              </header>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={chain.length <= 1 || loadingPuzzle}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45 disabled:pointer-events-none"
                >
                  <UndoIcon className="w-4 h-4" />
                  <span className="font-label text-[14px] font-semibold">
                    {copy.undoLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loadingPuzzle}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45"
                >
                  <RefreshIcon className="w-4 h-4" />
                  <span className="font-label text-[14px] font-semibold">
                    {copy.resetLabel}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleHint}
                disabled={isSolved || isHintLoading || loadingPuzzle}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-b-4 border-light-ink-border hover:opacity-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45 disabled:pointer-events-none"
              >
                <LightbulbIcon className="w-4 h-4" />
                <span className="font-label text-[14px] font-semibold">
                  {isHintLoading ? copy.checkingLabel : copy.hintLabel}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onNextPuzzle}
                  disabled={loadingPuzzle}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border-2 border-light-outline-variant hover:bg-light-surface-container-low transition-colors disabled:opacity-50"
                >
                  <ShuffleIcon className="w-4 h-4" />
                  <span className="font-label text-[13px] font-semibold">
                    {copy.newPuzzleLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleReportUnsolvable}
                  disabled={isSolved || isCheckingSolvable || loadingPuzzle}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border-2 border-light-outline-variant hover:border-light-primary hover:text-light-primary transition-colors disabled:opacity-45"
                >
                  <FlagIcon className="w-4 h-4" />
                  <span className="font-label text-[13px] font-semibold">
                    {isCheckingSolvable
                      ? copy.checkingSolvableLabel
                      : copy.unsolvableShortLabel}
                  </span>
                </button>
              </div>

              {solvableNotice && (
                <div
                  role="status"
                  className={`p-3.5 rounded-md border-2 flex flex-col gap-2 ${
                    solvableNotice.solvable
                      ? "bg-light-secondary-container/25 border-light-secondary text-light-on-surface"
                      : "bg-light-error-container/40 border-light-error text-light-on-surface"
                  }`}
                >
                  <p className="font-body text-[13px] leading-5 font-semibold">
                    {solvableNotice.text}
                  </p>
                  {!solvableNotice.solvable && (
                    <button
                      type="button"
                      onClick={onNextPuzzle}
                      className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary border-2 border-light-ink-border font-label text-[12px] font-semibold"
                    >
                      <ShuffleIcon className="w-3.5 h-3.5" />
                      {copy.newPuzzleLabel}
                    </button>
                  )}
                </div>
              )}

              {hintText && (
                <div className="p-4 rounded-md bg-light-surface-container-low border-2 border-light-outline-variant">
                  <p className="font-body text-[14px] leading-5 font-semibold text-light-on-surface">
                    {hintText}
                  </p>
                </div>
              )}
            </article>
          </aside>
        </main>
      </div>

      {/* Mobile-only Bottom Utility Controls */}
      <footer className="flex lg:hidden flex-col gap-2">
        {solvableNotice && (
          <div
            role="status"
            className={`p-3 rounded-md border-2 flex flex-col items-center gap-2 text-center ${
              solvableNotice.solvable
                ? "bg-light-secondary-container/25 border-light-secondary text-light-on-surface"
                : "bg-light-error-container/40 border-light-error text-light-on-surface"
            }`}
          >
            <p className="font-body text-[13px] leading-5 font-semibold">
              {solvableNotice.text}
            </p>
            {!solvableNotice.solvable && (
              <button
                type="button"
                onClick={onNextPuzzle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary border-2 border-light-ink-border font-label text-[12px] font-semibold"
              >
                <ShuffleIcon className="w-3.5 h-3.5" />
                {copy.newPuzzleLabel}
              </button>
            )}
          </div>
        )}

        {hintText && (
          <div className="p-3 rounded-md bg-light-surface-container-low border-2 border-light-outline-variant">
            <p className="font-body text-[13px] leading-5 font-semibold text-light-on-surface text-center">
              {hintText}
            </p>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={chain.length <= 1 || loadingPuzzle}
            className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45 disabled:pointer-events-none"
          >
            <UndoIcon className="w-4 h-4" />
            <span className="font-label text-[12px] font-semibold">
              {copy.undoLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={loadingPuzzle}
            className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45"
          >
            <RefreshIcon className="w-4 h-4" />
            <span className="font-label text-[12px] font-semibold">
              {copy.resetLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={isSolved || isHintLoading || loadingPuzzle}
            className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-b-4 border-light-ink-border hover:opacity-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45 disabled:pointer-events-none"
          >
            <LightbulbIcon className="w-4 h-4" />
            <span className="font-label text-[12px] font-semibold">
              {copy.hintShortLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={onNextPuzzle}
            disabled={loadingPuzzle}
            aria-label={copy.newPuzzleLabel}
            className="inline-flex items-center justify-center gap-1 px-2 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border hover:bg-light-surface-container-low active:translate-y-0.5 active:border-b-2 transition-transform duration-75 disabled:opacity-45"
          >
            <ShuffleIcon className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
