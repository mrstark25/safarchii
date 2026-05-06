"use client";

import { useEffect, useRef, useState } from "react";

const CHIPS = [
  "cheap 3-day family trip to Delhi with train from Mumbai",
  "luxury weekend in Jaipur with Vande Bharat",
  "solo 4-day Rishikesh with rafting",
  "5 days Goa, mid-range, pre-monsoon",
];

interface Props {
  onRun: (query: string) => void;
  running: boolean;
}

export function PromptCard({ onRun, running }: Props) {
  const [value, setValue] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (value.trim()) onRun(value.trim());
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [value, onRun]);

  return (
    <aside className="relative rounded-[2rem] p-8 md:p-9 bg-surface-raised border border-white/70 shadow-floating">
      {/* soft glow behind */}
      <div
        aria-hidden
        className="absolute -inset-0.5 rounded-[2rem] -z-10 opacity-60 blur-3xl animate-drift"
        style={{
          background:
            "conic-gradient(from 210deg at 50% 50%, oklch(58% 0.2 18 / 0.22), oklch(74% 0.17 60 / 0.2), oklch(56% 0.11 190 / 0.18), oklch(58% 0.2 18 / 0.22))",
        }}
      />

      <div className="flex justify-between items-center mb-5">
        <h3 className="font-sans text-sm font-medium tracking-wider uppercase text-ink-soft">
          What are you planning?
        </h3>
        <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
          <span className="w-1.5 h-1.5 rounded-full bg-jade shadow-[0_0_0_4px_oklch(62%_0.13_160_/_0.18)]" />
          agent idle
        </div>
      </div>

      <textarea
        ref={ta}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="cheap 3-day family trip to Delhi with train from Mumbai"
        spellCheck
        className="w-full min-h-[120px] resize-y p-5 border border-hairline rounded-2xl bg-bone font-serif text-xl leading-snug text-ink focus:outline-none focus:border-crimson focus:ring-4 focus:ring-crimson/10 transition"
      />

      <div className="flex flex-wrap gap-2 mt-5 mb-5">
        {CHIPS.map((c) => (
          <button key={c} className="chip" onClick={() => setValue(c)} type="button">
            {c}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center gap-3">
        <span className="font-mono text-xs text-ink-muted">
          <span className="kbd">⌘</span> + <span className="kbd">↵</span> to run · natural language, any city
        </span>
        <button
          className="btn btn-primary"
          onClick={() => value.trim() && onRun(value.trim())}
          disabled={running || !value.trim()}
          type="button"
        >
          {running ? "Agent running…" : "Plan & book"}
          <span className="arrow">→</span>
        </button>
      </div>
    </aside>
  );
}
