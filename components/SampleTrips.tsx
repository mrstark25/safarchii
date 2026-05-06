"use client";

import { SectionHead } from "./LocalPicks";

const TRIPS = [
  {
    cat: "Couple · 3 days",
    title: "Paris, a short weekend",
    blurb: "BA to CDG, Hôtel Fabric, Marais walk, Musée d'Orsay, Canal Saint-Martin, Shakespeare & Co.",
    query: "3-day Paris weekend from London for 2, mid-budget, flying",
  },
  {
    cat: "Couple · 7 days",
    title: "Bali, rice & reef",
    blurb: "SQ via Changi, Bisma Eight in Ubud, Canggu scooter days, sunset at Jimbaran.",
    query: "7-day Bali honeymoon from London, mid-budget, flight",
  },
  {
    cat: "Solo · 5 days",
    title: "Tokyo, sakura week",
    blurb: "HND direct, Trunk in Yoyogi, Tsukiji dawn, teamLab Planets, Omoide Yokocho at night.",
    query: "solo 5-day Tokyo trip from New York in April for sakura",
  },
  {
    cat: "Friends · 4 days",
    title: "Lisbon, long weekend",
    blurb: "TAP to LIS, Alfama walks, Time Out market lunch, Fado in the old quarter.",
    query: "4 days Lisbon with 3 friends from London, mid-range",
  },
];

export function SampleTrips() {
  function trigger(query: string) {
    // Dispatch a CustomEvent — Hero listens and mounts AgentStage with this query.
    window.dispatchEvent(
      new CustomEvent("safarchii:run", { detail: { query } })
    );
    // Scroll to where AgentStage will mount.
    setTimeout(() => {
      document.querySelector("main")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }

  return (
    <section id="trips" className="mb-24 md:mb-32">
      <SectionHead
        eyebrow="Sample trips"
        title={<>Click one. Watch it <span className="italic-accent">run</span>.</>}
        meta="Pre-baked briefs · good starting points"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TRIPS.map((t) => (
          <button
            key={t.title}
            onClick={() => trigger(t.query)}
            type="button"
            className="group text-left p-5 rounded-2xl bg-surface-raised border border-hairline hover:border-plum hover:-translate-y-1 hover:shadow-raised transition"
          >
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-crimson mb-2">
              {t.cat}
            </div>
            <h4 className="font-serif text-xl mb-2 leading-tight">{t.title}</h4>
            <p className="text-sm text-ink-soft leading-relaxed">{t.blurb}</p>
            <div className="mt-4 font-mono text-xs text-ink-muted flex items-center gap-1 group-hover:text-plum transition">
              Run this brief <span className="arrow">→</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
