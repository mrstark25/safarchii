"use client";

import { useEffect, useRef } from "react";

interface Props {
  lines: string[];
  done: boolean;
}

export function ThinkFeed({ lines, done }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines.length]);

  return (
    <div
      ref={scrollRef}
      className="bg-surface-raised border border-hairline rounded-3xl px-8 py-5 shadow-soft font-mono text-[0.82rem] max-h-[260px] overflow-y-auto"
    >
      {lines.length === 0 ? (
        <div className="flex items-center gap-3 text-ink-muted py-2">
          <span className="w-2 h-2 rounded-full bg-saffron animate-pulse" />
          <span>Connecting to Groq…</span>
        </div>
      ) : (
        <div className="flex flex-col">
          {lines.map((line, i) => (
            <div
              key={i}
              className="grid grid-cols-[72px_16px_1fr] gap-3 py-1.5 text-ink-soft animate-rise"
            >
              <span className="text-ink-muted">
                {new Date().toTimeString().slice(0, 8)}
              </span>
              <span
                className={`w-2 h-2 rounded-full mt-2 ${
                  done && i === lines.length - 1
                    ? "bg-jade"
                    : i === lines.length - 1
                    ? "bg-saffron animate-pulse"
                    : "bg-jade/70"
                }`}
              />
              <span>{line}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
