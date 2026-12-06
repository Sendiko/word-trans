"use client";

import React, { useEffect, useRef } from "react";
import { CloseIcon } from "./Icons";

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  desc: string;
  rules: [string, string, string];
  gotItLabel: string;
}

export function RulesModal({
  open,
  onClose,
  title,
  desc,
  rules,
  gotItLabel,
}: RulesModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="modal-rules-title"
      aria-describedby="modal-rules-desc"
      className="m-auto rounded-xl bg-light-surface-container-lowest text-light-on-surface border-2 border-b-4 border-light-ink-border p-6 max-w-sm sm:max-w-md w-[calc(100%-2rem)] backdrop:bg-light-on-surface/50"
    >
      <header className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2
            id="modal-rules-title"
            className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface"
          >
            {title}
          </h2>
          <p
            id="modal-rules-desc"
            className="font-body text-[14px] leading-5 text-light-on-surface-variant mt-0.5"
          >
            {desc}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface border-2 border-light-ink-border hover:bg-light-surface-container transition-colors"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </header>

      <div className="flex flex-col gap-2.5 mb-6">
        {rules.map((rule, i) => (
          <p
            key={i}
            className="font-body text-[14px] leading-5 text-light-on-surface"
          >
            {rule}
          </p>
        ))}
      </div>

      <footer className="flex items-center justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2 rounded-full bg-light-primary text-light-on-primary border-2 border-b-4 border-light-ink-border hover:bg-light-primary-container active:translate-y-0.5 active:border-b-2 transition-transform duration-75 ease-out font-label text-[14px] font-semibold"
        >
          {gotItLabel}
        </button>
      </footer>
    </dialog>
  );
}
