"use client";

import React, { useState } from "react";
import { Language, WordLength, UI_COPY } from "@/lib/gameEngine";
import { SetupMenu } from "./SetupMenu";
import { GameplayScreen } from "./GameplayScreen";
import { PuzzleCompleteScreen } from "./PuzzleCompleteScreen";
import { RulesModal } from "./RulesModal";

export function WordLadderGame() {
  const [screen, setScreen] = useState<"setup" | "play" | "complete">("setup");
  const [lang, setLang] = useState<Language>("eng");
  const [wordLength, setWordLength] = useState<WordLength>(4);
  const [puzzleIndex, setPuzzleIndex] = useState<number>(0);
  const [completedChain, setCompletedChain] = useState<string[]>([]);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);

  const copy = UI_COPY[lang];

  return (
    <>
      {screen === "setup" && (
        <SetupMenu
          lang={lang}
          wordLength={wordLength}
          onSelectLang={(nextLang) => {
            setLang(nextLang);
            setPuzzleIndex(0);
          }}
          onSelectLength={(nextLen) => {
            setWordLength(nextLen);
            setPuzzleIndex(0);
          }}
          onStart={() => setScreen("play")}
          onOpenRules={() => setRulesOpen(true)}
        />
      )}

      {screen === "play" && (
        <GameplayScreen
          key={`${lang}-${wordLength}-${puzzleIndex}`}
          lang={lang}
          wordLength={wordLength}
          puzzleIndex={puzzleIndex}
          onBack={() => setScreen("setup")}
          onSelectLang={(nextLang) => {
            setLang(nextLang);
            setPuzzleIndex(0);
          }}
          onSelectLength={(nextLen) => {
            setWordLength(nextLen);
            setPuzzleIndex(0);
          }}
          onNextPuzzle={() => setPuzzleIndex((idx) => idx + 1)}
          onComplete={(finalChain) => {
            setCompletedChain(finalChain);
            setScreen("complete");
          }}
          onOpenRules={() => setRulesOpen(true)}
        />
      )}

      {screen === "complete" && (
        <PuzzleCompleteScreen
          lang={lang}
          wordLength={wordLength}
          chain={completedChain}
          onSelectLang={(nextLang) => setLang(nextLang)}
          onPlayNext={() => {
            setPuzzleIndex((idx) => idx + 1);
            setScreen("play");
          }}
          onSetup={() => setScreen("setup")}
        />
      )}

      <RulesModal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title={copy.modalTitle}
        desc={copy.modalDesc}
        rules={screen === "setup" ? copy.setupRules : copy.gameplayRules}
        gotItLabel={copy.gotIt}
      />
    </>
  );
}
