import React from "react";

interface LetterTilesProps {
  word: string;
  prevWord?: string | null;
  isGoal?: boolean;
}

export function LetterTiles({ word, prevWord = null, isGoal = false }: LetterTilesProps) {
  const isLong = word.length >= 6;
  const sizeClass = isLong
    ? "w-9 h-10 sm:w-10 sm:h-11 text-sm leading-5 font-bold"
    : "w-11 h-12 sm:w-12 sm:h-14 text-[20px] sm:text-[22px] leading-7 font-bold";

  return (
    <div className="flex items-center justify-center gap-1.5 flex-wrap">
      {word.split("").map((ch, idx) => {
        const changed = prevWord ? prevWord[idx] !== ch : false;
        let colorClass =
          "bg-light-surface-container-low text-light-on-surface border-light-ink-border";
        if (isGoal) {
          colorClass =
            "bg-light-secondary-container text-light-on-secondary-container border-light-ink-border";
        } else if (changed) {
          colorClass =
            "bg-light-surface-variant text-light-primary border-light-primary";
        }

        return (
          <span
            key={`${idx}-${ch}`}
            className={`inline-flex items-center justify-center rounded-sm border-2 border-b-4 font-mono select-none ${sizeClass} ${colorClass}`}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}
