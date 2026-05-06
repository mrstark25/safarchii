"use client";

import { useState } from "react";
import type { Itinerary, ItineraryEvent } from "@/lib/types";
import { money } from "@/lib/utils";

interface Props {
  itinerary: Itinerary;
  climate?: string;
}

export function ItineraryView({ itinerary, climate }: Props) {
  const [active, setActive] = useState(1);
  const day = itinerary.days[active - 1];

  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-0">
      <div className="md:pr-6 md:sticky md:top-28 self-start">
        <ol className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0">
          {itinerary.days.map((d, i) => {
            const n = i + 1;
            const isActive = n === active;
            return (
              <li key={n} className="md:w-full flex-shrink-0">
                <button
                  onClick={() => setActive(n)}
                  type="button"
                  className={`w-full text-left px-4 py-3 rounded-2xl border transition-all ${
                    isActive
                      ? "border-plum bg-plum text-bone"
                      : "border-hairline bg-surface text-ink-soft hover:border-plum/40"
                  }`}
                >
                  <span
                    className={`block font-mono text-[0.68rem] uppercase tracking-[0.12em] mb-0.5 ${
                      isActive ? "text-bone/70" : "text-ink-muted"
                    }`}
                  >
                    Day {n}
                  </span>
                  <span className="block font-serif text-lg leading-tight">{d.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {climate && (
          <div className="hidden md:block mt-4 p-3 bg-bone-warm rounded-xl text-xs text-ink-soft font-mono leading-relaxed">
            {climate}
          </div>
        )}
      </div>

      <div className="md:pl-8 md:border-l border-hairline">
        {day && day.events.length > 0 ? (
          <div className="flex flex-col gap-4">
            {day.events.map((e, i) => (
              <EventCard key={e.id || i} event={e} />
            ))}
          </div>
        ) : (
          <div className="bg-surface-raised border border-hairline rounded-2xl p-8">
            <p className="font-serif text-lg text-ink-soft">
              Free day — breakfast in, slow walks, a long lunch.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function EventCard({ event }: { event: ItineraryEvent }) {
  return (
    <div className="grid grid-cols-[100px_1fr] gap-5 p-5 bg-surface-raised border border-hairline rounded-2xl transition-colors hover:border-plum/40">
      <div>
        <div className="font-serif text-2xl text-plum leading-none">{event.time}</div>
        <div className="font-mono text-[0.66rem] text-ink-muted mt-1.5 uppercase tracking-widest">
          {event.duration}
        </div>
      </div>
      <div>
        <div className="font-serif text-xl mb-1">{event.title}</div>
        {event.note && <div className="text-sm text-ink-soft mb-2 leading-relaxed">{event.note}</div>}
        <div className="flex gap-4 font-mono text-xs text-ink-muted">
          <span className="bg-bone-warm px-2 py-0.5 rounded text-ink-soft">{event.category}</span>
          <span>{event.cost ? money(event.cost, event.currency || "INR") + " / group" : "Free"}</span>
        </div>
      </div>
    </div>
  );
}
