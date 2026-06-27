import React from "react";

const TABS = [
  { key: "notes", label: "Notes" },
  { key: "flashcards", label: "Flashcards" },
  { key: "quiz", label: "Quiz" },
  { key: "chat", label: "Ask" },
];

export default function TabBar({ active, onChange }) {
  return (
    <div className="flex gap-1 border-b border-ink/10 px-8 pt-5 bg-parchment">
      {TABS.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`relative px-4 py-2.5 text-sm font-medium font-body rounded-t-md transition-colors
            ${
              active === t.key
                ? "text-ink bg-parchment-dim"
                : "text-ink/45 hover:text-ink/70"
            }`}
        >
          {t.label}
          {active === t.key && (
            <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-amber rounded-t" />
          )}
        </button>
      ))}
    </div>
  );
}
