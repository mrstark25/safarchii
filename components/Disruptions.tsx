"use client";

import { useState } from "react";
import type { Disruption, Itinerary } from "@/lib/types";

interface Props {
  disruptions: Disruption[];
  itinerary: Itinerary;
  activeDay: number;
  aiAvailable: boolean;
}

export function Disruptions({ disruptions, itinerary, activeDay, aiAvailable }: Props) {
  const [outcomes, setOutcomes] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});

  async function replan(d: Disruption) {
    setPending((p) => ({ ...p, [d.id]: true }));
    try {
      const res = await fetch("/api/replan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disruption: d, itinerary, activeDay }),
      });
      const json = (await res.json()) as { outcome?: string };
      if (json.outcome) setOutcomes((o) => ({ ...o, [d.id]: json.outcome! }));
    } catch {
      // silent — leaves original copy
    } finally {
      setPending((p) => ({ ...p, [d.id]: false }));
    }
  }

  return (
    <section className="relative rounded-[2rem] p-8 md:p-12 overflow-hidden bg-gradient-to-br from-ink via-[oklch(24%_0.05_320)] to-plum text-bone">
      <div
        aria-hidden
        className="absolute -top-[40%] -right-[10%] w-[500px] h-[500px] rounded-full"
        style={{ background: "radial-gradient(circle, oklch(74% 0.17 60 / 0.25), transparent 60%)" }}
      />

      <div className="relative">
        <div className="font-mono text-xs uppercase tracking-[0.18em] text-saffron mb-2">
          Live · agent is watching
        </div>
        <h2 className="display text-4xl md:text-5xl mb-4">
          Things <span className="italic text-saffron">shifted</span>. Here&apos;s what I did.
        </h2>
        <p className="max-w-[56ch] text-white/80 text-base md:text-lg mb-8 leading-relaxed">
          Real trips don&apos;t stay on rails. The agent monitors train NTES feeds, weather, and hotel inventory, and resequences before you notice.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {disruptions.map((d) => {
            const sevColor =
              d.severity === "critical"
                ? "border-crimson/60 text-[#ff9494]"
                : d.severity === "warning"
                ? "border-saffron/50 text-saffron"
                : "border-teal/40 text-teal";
            const outcome = outcomes[d.id] || d.resolution.outcome;
            return (
              <div
                key={d.id}
                className={`bg-white/[0.06] border ${sevColor} rounded-2xl p-5 backdrop-blur-sm`}
              >
                <div className={`font-mono text-[0.68rem] uppercase tracking-[0.15em] mb-1.5 opacity-90 ${sevColor.split(" ")[1]}`}>
                  {d.severity}
                </div>
                <h4 className="text-lg mb-1 text-bone">{d.title}</h4>
                <p className="text-sm text-white/80 mb-3 leading-relaxed">{d.detail}</p>
                <div className="font-mono text-xs pt-3 border-t border-white/10 text-white/75 space-y-1.5">
                  <b className="block text-saffron font-serif font-medium text-[0.95rem]">
                    ↳ {d.resolution.label}
                  </b>
                  <span>{outcome}</span>
                </div>
                {aiAvailable && (
                  <button
                    onClick={() => replan(d)}
                    disabled={pending[d.id]}
                    type="button"
                    className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.1em] px-3 py-1.5 rounded-full bg-white/10 hover:bg-saffron hover:text-ink border border-white/20 hover:border-saffron transition disabled:opacity-50"
                  >
                    {pending[d.id] ? "Replanning…" : "Replan with AI ↻"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
