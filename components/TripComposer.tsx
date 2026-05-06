"use client";

import { useEffect, useRef, useState } from "react";

const CHIPS = [
  "cheap weekend Goa from Mumbai for 2",
  "3-day Jaipur trip from Delhi for couple, mid-budget",
  "cheap 4 days Rishikesh from Delhi, friends, May 12 2026",
  "5-day Bali honeymoon from Mumbai starting June 10 2026",
  "solo flight to Tokyo from Delhi for sakura",
  "cheap Agra day trip from Delhi for family of 4",
];

export function TripComposer() {
  const [value, setValue] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function submit() {
    const q = value.trim();
    if (!q) {
      ta.current?.focus();
      return;
    }
    window.dispatchEvent(new CustomEvent("safarchii:run", { detail: { query: q } }));
  }

  return (
    <section id="compose" className="mb-24 md:mb-32">
      <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-bone-warm via-surface-raised to-bone shadow-floating border border-white/70">
        {/* ambient glow */}
        <div
          aria-hidden
          className="absolute -inset-0.5 rounded-[2rem] -z-10 opacity-50 blur-3xl animate-drift"
          style={{
            background:
              "conic-gradient(from 30deg at 70% 30%, oklch(58% 0.2 18 / 0.18), oklch(74% 0.17 60 / 0.2), oklch(32% 0.12 340 / 0.18), oklch(58% 0.2 18 / 0.18))",
          }}
        />

        <div className="relative grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-8 md:gap-12 p-8 md:p-12 items-center">
          <div>
            <div className="eyebrow mb-4">Your turn</div>
            <h2 className="display text-[clamp(2rem,1rem+3.5vw,3.6rem)] mb-4">
              Plan <span className="italic-accent">your own</span> trip.
            </h2>
            <p className="text-base md:text-lg text-ink-soft max-w-[42ch] leading-relaxed">
              Any destination, any dates, any party size. Write it the way you&apos;d text a friend —
              the agent handles the rest — flights from Skyscanner / Booking.com, trains from IRCTC,
              and real stays in INR. Type <span className="font-mono text-ink">cheap</span> to route via train.
            </p>
            <div className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted">
              <span className="kbd">⌘</span> + <span className="kbd">↵</span> to run
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <textarea
              ref={ta}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 5-day food tour of Tokyo from Singapore in late April, mid-budget for 2"
              spellCheck
              className="w-full min-h-[140px] resize-y p-5 border border-hairline rounded-2xl bg-bone font-serif text-xl leading-snug text-ink focus:outline-none focus:border-crimson focus:ring-4 focus:ring-crimson/10 transition shadow-soft"
            />

            <div className="flex flex-wrap gap-2">
              {CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue(c)}
                  className="chip"
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <span className="font-mono text-xs text-ink-muted">
                Groq · Llama 3.3 70B · free during beta
              </span>
              <button
                className="btn btn-primary"
                type="button"
                onClick={submit}
                disabled={!value.trim()}
              >
                Plan & price
                <span className="arrow">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
