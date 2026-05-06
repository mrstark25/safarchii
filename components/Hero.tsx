import { AgentDemo } from "./AgentDemo";

export function Hero() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] gap-10 md:gap-16 pt-12 md:pt-24 pb-24 md:pb-32 items-center">
      <div>
        <div className="eyebrow mb-6">An autonomous travel agent · worldwide</div>
        <h1 className="display text-[clamp(2.5rem,1.2rem+6vw,6rem)] mb-8">
          Tell it the trip.
          <br />
          It <span className="italic-accent">plans, prices,</span>
          <br />
          and <span className="shimmer-text">hands off</span> the booking.
        </h1>
        <p className="text-lg md:text-xl text-ink-soft max-w-[48ch] mb-10 leading-relaxed">
          One prompt — &ldquo;3-day Paris weekend from London for 2&rdquo; — and the agent
          pulls live flights from <span className="italic text-ink">Skyscanner</span>, real
          stays from <span className="italic text-ink">Booking.com</span>, ranks them against
          your brief, sequences the days like a local. You only hand off to the provider
          when you&apos;re ready to book.
        </p>

        <div className="grid grid-cols-3 gap-8 pt-8 border-t border-hairline max-w-[520px]">
          <Stat n="42 s" l="median plan-to-handoff" />
          <Stat n="6 APIs" l="stitched per run" />
          <Stat n="0" l="surcharge · we earn affiliate" />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4 text-sm">
          <a
            href="#compose"
            className="btn btn-primary"
          >
            Plan your own trip
            <span className="arrow">→</span>
          </a>
          <a
            href="#trips"
            className="font-mono text-[0.7rem] uppercase tracking-[0.12em] underline underline-offset-4 decoration-crimson text-ink-soft hover:text-crimson transition"
          >
            Or pick a sample
          </a>
        </div>
      </div>

      <AgentDemo />
    </section>
  );
}

function Stat({ n, l }: { n: string; l: string }) {
  return (
    <div>
      <div className="font-serif text-3xl text-plum tracking-tighter">{n}</div>
      <div className="text-xs text-ink-muted tracking-wide mt-1">{l}</div>
    </div>
  );
}
