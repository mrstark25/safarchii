import { SectionHead } from "./LocalPicks";

const STEPS = [
  {
    n: "01 · Parse",
    title: "Intent extraction",
    blurb:
      "LLM pulls destination, dates, travellers, budget, and preferences. Asks one clarifier only if confidence is low — otherwise it runs.",
  },
  {
    n: "02 · Search",
    title: "Multi-provider fan-out",
    blurb:
      "Live flight inventory from Skyscanner. Real hotel availability from Booking.com. Parallel requests, timeout + stitch, never serial.",
  },
  {
    n: "03 · Rank",
    title: "Preference model",
    blurb:
      "Family ≠ solo ≠ couple. The agent weights duration, on-time record, proximity to what matters, and review freshness per brief.",
  },
  {
    n: "04 · Sequence",
    title: "Day shaping",
    blurb:
      "Cafés in the morning, museums when lines are short, food when locals eat. Slots blocks around flight arrivals and jet-lag windows.",
  },
  {
    n: "05 · Handoff",
    title: "Per-offer provider checkout",
    blurb:
      "Each Book button points at the exact Skyscanner or Booking.com offer we showed you. No surprise prices, no re-search. Your card stays with the provider.",
  },
  {
    n: "06 · Monitor",
    title: "Live re-planner",
    blurb:
      "Flight status, weather, and hotel inventory feeds. The loop keeps watching and resequences your plan when something shifts.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mb-24 md:mb-32">
      <SectionHead
        eyebrow="How it works"
        title={<>Six tools. One loop. <span className="italic-accent">Providers close it.</span></>}
        meta="Under the hood — agentic v0.6"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STEPS.map((s) => (
          <div
            key={s.n}
            className="p-5 rounded-2xl bg-surface-raised border border-hairline hover:border-plum/40 hover:-translate-y-0.5 hover:shadow-raised transition"
          >
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-crimson mb-2">
              {s.n}
            </div>
            <h4 className="font-serif text-xl mb-2">{s.title}</h4>
            <p className="text-sm text-ink-soft leading-relaxed">{s.blurb}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
