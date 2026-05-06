"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "parse" | "search" | "rank" | "plan" | "book" | "done";

interface ScriptEvent {
  at: number;
  phase: Phase;
  text: string;
  reveal?: "intent" | "flight" | "hotel" | "itinerary" | "handoff";
}

/**
 * 14.5s script — Paris-from-London couple's weekend.
 * Shows live sourcing from Skyscanner + Booking.com and a per-offer booking handoff.
 */
const SCRIPT: ScriptEvent[] = [
  // parse
  { at: 100, phase: "parse", text: 'Query received · "3-day Paris weekend from London for 2, mid-budget"' },
  { at: 500, phase: "parse", text: "Extracting intent — destination, dates, travellers, budget" },
  { at: 1000, phase: "parse", text: "Parsed: paris · london · 3 days · couple · mid · flight", reveal: "intent" },

  // fan-out
  { at: 1700, phase: "search", text: "Fan-out · Skyscanner + Booking.com + Amadeus + Google Places" },
  { at: 2100, phase: "search", text: "Skyscanner · 47 flights LHR→CDG in window · live pricing" },
  { at: 2500, phase: "search", text: "Booking.com · 312 stays near Le Marais · real inventory" },
  { at: 2900, phase: "search", text: "Amadeus · cross-check carrier codes and seat availability" },
  { at: 3300, phase: "search", text: "AccuWeather · Paris 18°C · mild, dry through the trip" },

  // rank
  { at: 4000, phase: "rank", text: "Scoring flights · cost × duration × on-time record" },
  { at: 4400, phase: "rank", text: "Top · BA 307 LHR→CDG · $128 · 1h 30m · nonstop", reveal: "flight" },
  { at: 4900, phase: "rank", text: "Scoring stays · couple-fit + walk-to-cafés + quiet" },
  { at: 5400, phase: "rank", text: "Top · Hôtel Fabric · $184/night · 4.6★ · 11e", reveal: "hotel" },

  // plan
  { at: 6200, phase: "plan", text: "Shaping itinerary around 11:00 CDG arrival + jet-lag window" },
  { at: 6700, phase: "plan", text: "Day 1 · Marais walk · L'As du Fallafel · Seine sunset" },
  { at: 7300, phase: "plan", text: "Day 2 · Musée d'Orsay early · Bouillon Pigalle · Canal walk" },
  { at: 7900, phase: "plan", text: "Day 3 · Shakespeare & Co · 18:00 return flight", reveal: "itinerary" },

  // book — provider handoff
  { at: 8800, phase: "book", text: "Pinning offer IDs · BA 307 · Hôtel Fabric std double" },
  { at: 9300, phase: "book", text: "Building Skyscanner deep-link → booking agent BA.com" },
  { at: 9900, phase: "book", text: "Building Booking.com property deep-link with dates + guests" },
  { at: 10800, phase: "book", text: "User clicks · lands on provider checkout for this exact offer" },
  { at: 11300, phase: "book", text: "Card + Apple Pay + Google Pay · handled by the provider" },
  { at: 11800, phase: "book", text: "Safarchii never touches the payment — clean handoff", reveal: "handoff" },

  // done
  { at: 12600, phase: "done", text: "Booked · 2 flight segments · 2 hotel nights · ~$680 final" },
  { at: 13300, phase: "done", text: "Monitoring · flight status + weather until check-in" },
  { at: 14200, phase: "done", text: "Confirmation emails from BA + Booking landed in your inbox" },
];

const CYCLE_MS = 14500;
const PAUSE_MS = 2500;
const TOTAL = CYCLE_MS + PAUSE_MS;

const PHASE_META: Record<Phase, { label: string; color: string; bg: string }> = {
  parse: { label: "Parsing", color: "text-crimson", bg: "bg-crimson" },
  search: { label: "Fan-out", color: "text-saffron", bg: "bg-saffron" },
  rank: { label: "Ranking", color: "text-plum", bg: "bg-plum" },
  plan: { label: "Planning", color: "text-teal", bg: "bg-teal" },
  book: { label: "Handoff", color: "text-jade", bg: "bg-jade" },
  done: { label: "Sealed", color: "text-ink", bg: "bg-ink" },
};

export function AgentDemo() {
  const [lines, setLines] = useState<Array<{ text: string; phase: Phase; time: string }>>([]);
  const [phase, setPhase] = useState<Phase>("parse");
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [elapsed, setElapsed] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    function scheduleCycle() {
      setLines([]);
      setRevealed(new Set());
      setPhase("parse");
      setElapsed(0);

      const t0 = Date.now();

      for (const ev of SCRIPT) {
        const id = window.setTimeout(() => {
          if (cancelled) return;
          setPhase(ev.phase);
          setLines((prev) => [
            ...prev,
            {
              text: ev.text,
              phase: ev.phase,
              time: fmtElapsed(Date.now() - t0),
            },
          ]);
          if (ev.reveal) {
            setRevealed((prev) => {
              const next = new Set(prev);
              next.add(ev.reveal as string);
              return next;
            });
          }
        }, ev.at);
        timers.push(id);
      }

      const tick = window.setInterval(() => {
        if (cancelled) return;
        const e = Date.now() - t0;
        setElapsed(e);
        if (e >= TOTAL) window.clearInterval(tick);
      }, 60);
      timers.push(tick);

      const restartId = window.setTimeout(() => {
        if (cancelled) return;
        scheduleCycle();
      }, TOTAL);
      timers.push(restartId);
    }

    scheduleCycle();
    return () => {
      cancelled = true;
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, []);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [lines.length]);

  const meta = PHASE_META[phase];
  const progress = Math.min(100, (elapsed / CYCLE_MS) * 100);

  return (
    <aside
      className="relative rounded-[2rem] bg-surface-raised border border-white/70 shadow-floating overflow-hidden flex flex-col"
      style={{ minHeight: 580 }}
      aria-label="Agent demo — live replay"
    >
      <div
        aria-hidden
        className="absolute -inset-0.5 rounded-[2rem] -z-10 opacity-60 blur-3xl animate-drift"
        style={{
          background:
            "conic-gradient(from 210deg at 50% 50%, oklch(58% 0.2 18 / 0.22), oklch(74% 0.17 60 / 0.2), oklch(56% 0.11 190 / 0.18), oklch(58% 0.2 18 / 0.22))",
        }}
      />

      {/* header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-hairline">
        <div className="flex items-center gap-3">
          <span className="relative flex items-center justify-center w-2 h-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-crimson opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-crimson" />
          </span>
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.15em] text-ink-muted">
            Live replay · Safarchii × Skyscanner × Booking
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] px-2 py-1 rounded-full bg-bone-warm border border-hairline ${meta.color}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${meta.bg}`} />
            {meta.label}
          </span>
          <span className="font-mono text-[0.7rem] text-ink-muted tabular-nums">{fmtClock(elapsed)}</span>
        </div>
      </div>

      {/* log feed */}
      <div
        ref={feedRef}
        className="flex-1 overflow-y-auto px-6 py-4 font-mono text-[0.78rem] leading-relaxed min-h-[180px] max-h-[240px]"
      >
        {lines.length === 0 ? (
          <div className="text-ink-muted opacity-60 italic">Connecting …</div>
        ) : (
          lines.map((l, i) => (
            <div
              key={`${i}-${l.text}`}
              className="grid grid-cols-[44px_12px_1fr] gap-2 py-0.5 animate-rise"
            >
              <span className="text-ink-muted">{l.time}</span>
              <span
                className={`mt-[7px] w-1.5 h-1.5 rounded-full ${PHASE_META[l.phase].bg} ${
                  i === lines.length - 1 ? "animate-pulse" : ""
                }`}
              />
              <span className={i === lines.length - 1 ? "text-ink" : "text-ink-soft"}>{l.text}</span>
            </div>
          ))
        )}
      </div>

      {/* data reveals */}
      <div className="px-6 pb-5 flex flex-col gap-2.5 border-t border-hairline pt-4">
        <IntentPreview visible={revealed.has("intent")} />
        <FlightPreview visible={revealed.has("flight")} />
        <HotelPreview visible={revealed.has("hotel")} />
        <ItineraryPreview visible={revealed.has("itinerary")} />
        <HandoffPreview visible={revealed.has("handoff")} />
      </div>

      {/* progress bar */}
      <div className="relative h-1.5 bg-bone-warm overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-crimson via-saffron to-plum transition-[width] duration-75 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </aside>
  );
}

function Reveal({ visible, children }: { visible: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`transition-all duration-500 ease-out ${
        visible ? "opacity-100 translate-y-0 max-h-20" : "opacity-0 -translate-y-1 max-h-0"
      } overflow-hidden`}
    >
      {children}
    </div>
  );
}

function IntentPreview({ visible }: { visible: boolean }) {
  return (
    <Reveal visible={visible}>
      <div className="flex flex-wrap gap-1.5 items-center">
        <span className="font-mono text-[0.66rem] uppercase tracking-widest text-ink-muted">intent</span>
        {["paris", "london", "3d", "couple", "mid", "flight"].map((v) => (
          <span
            key={v}
            className="font-mono text-[0.7rem] px-2 py-0.5 rounded-full bg-bone border border-hairline text-ink-soft"
          >
            {v}
          </span>
        ))}
      </div>
    </Reveal>
  );
}

function FlightPreview({ visible }: { visible: boolean }) {
  return (
    <Reveal visible={visible}>
      <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-bone border border-plum/30">
        <div className="font-serif text-base text-plum leading-none">08:40</div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-[0.85rem] truncate">British Airways BA307</div>
          <div className="font-mono text-[0.66rem] text-ink-muted">LHR → CDG · 1h 30m · nonstop</div>
        </div>
        <div className="font-serif text-base">$128</div>
      </div>
    </Reveal>
  );
}

function HotelPreview({ visible }: { visible: boolean }) {
  return (
    <Reveal visible={visible}>
      <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-bone border border-plum/30">
        <div
          className="w-10 h-10 rounded-lg flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #fce7f3, #be185d)" }}
        />
        <div className="flex-1 min-w-0">
          <div className="font-medium text-[0.85rem] truncate">Hôtel Fabric, 11e</div>
          <div className="font-mono text-[0.66rem] text-ink-muted">4.6 ★ · rooftop · 9 min to Bastille</div>
        </div>
        <div className="font-serif text-base">$184</div>
      </div>
    </Reveal>
  );
}

function ItineraryPreview({ visible }: { visible: boolean }) {
  return (
    <Reveal visible={visible}>
      <div className="flex gap-1.5">
        {[
          { d: "D1", t: "Marais · Fallafel" },
          { d: "D2", t: "Orsay · Pigalle" },
          { d: "D3", t: "Canal · Shake." },
        ].map((b) => (
          <div key={b.d} className="flex-1 px-2.5 py-1.5 rounded-lg bg-bone border border-hairline">
            <div className="font-mono text-[0.6rem] uppercase tracking-widest text-ink-muted">{b.d}</div>
            <div className="font-serif text-[0.78rem] leading-tight truncate">{b.t}</div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

function HandoffPreview({ visible }: { visible: boolean }) {
  return (
    <Reveal visible={visible}>
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-jade/10 border border-jade/40">
        <span className="text-jade">→</span>
        <span className="font-mono text-[0.72rem] text-ink">
          Handoff · <b>Skyscanner</b> + <b>Booking.com</b> · ~$680 est.
        </span>
        <span className="ml-auto font-mono text-[0.66rem] text-ink-muted">per-offer</span>
      </div>
    </Reveal>
  );
}

function fmtClock(ms: number): string {
  const total = Math.min(ms, CYCLE_MS);
  const s = Math.floor(total / 1000);
  return `0:${String(s).padStart(2, "0")}`;
}

function fmtElapsed(ms: number): string {
  return `+${(ms / 1000).toFixed(1)}s`;
}
