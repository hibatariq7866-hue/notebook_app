import React, { useState } from "react";
import { EmptyState } from "./NotesView.jsx";

export default function FlashcardsView({ material, onGenerate, loading }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cards = material.flashcards;

  if (!cards || cards.length === 0) {
    return (
      <EmptyState
        title="No flashcards yet"
        body="Get a stack of spaced-repetition flashcards covering the key concepts — definitions, reasoning, and comparisons."
        actionLabel={loading ? "Building your deck…" : "Generate flashcards"}
        onAction={onGenerate}
        loading={loading}
      />
    );
  }

  const card = cards[index];

  const next = () => {
    setFlipped(false);
    setTimeout(() => setIndex((i) => (i + 1) % cards.length), 150);
  };
  const prev = () => {
    setFlipped(false);
    setTimeout(() => setIndex((i) => (i - 1 + cards.length) % cards.length), 150);
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4 flex flex-col items-center">
      <div className="flex items-center justify-between w-full mb-4">
        <span className="text-xs font-mono text-ink/40">
          card {index + 1} / {cards.length}
        </span>
        {card.topic && (
          <span className="text-xs font-mono bg-sage/15 text-sage-dark px-2 py-1 rounded">
            {card.topic}
          </span>
        )}
      </div>

      <div
        className={`flip-card w-full h-64 cursor-pointer ${flipped ? "flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
      >
        <div className="flip-card-inner relative w-full h-full">
          <div className="flip-card-face bg-white rounded-xl shadow-card border-2 border-ink flex items-center justify-center p-8">
            <p className="font-display text-xl text-center text-ink leading-snug">{card.front}</p>
          </div>
          <div className="flip-card-face flip-card-back bg-amber rounded-xl shadow-card border-2 border-ink flex items-center justify-center p-8">
            <p className="font-body text-base text-center text-ink-deep leading-relaxed font-medium">
              {card.back}
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-ink/40 mt-3">tap the card to flip</p>

      <div className="flex gap-3 mt-6">
        <button
          onClick={prev}
          className="px-4 py-2 rounded-md border border-ink/15 text-ink/70 hover:bg-ink/5 text-sm font-medium"
        >
          ← Previous
        </button>
        <button
          onClick={next}
          className="px-4 py-2 rounded-md bg-ink text-parchment hover:bg-ink-light text-sm font-medium"
        >
          Next →
        </button>
      </div>

      <button
        onClick={onGenerate}
        disabled={loading}
        className="mt-8 text-xs text-ink/40 hover:text-amber-dark underline-offset-2 hover:underline disabled:opacity-50"
      >
        {loading ? "Regenerating…" : "Regenerate this deck"}
      </button>
    </div>
  );
}
