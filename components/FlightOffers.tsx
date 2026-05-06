"use client";

import type { Flight, Intent } from "@/lib/types";
import { money } from "@/lib/utils";

interface Props {
  flights: Flight[];
  intent: Intent;
  onSelect: (f: Flight) => void;
  selectedId?: string;
}

export function FlightOffers({ flights, onSelect, selectedId }: Props) {
  if (!flights.length) return null;

  const cheapest = [...flights].sort(
    (a, b) => Math.min(...a.fares.map((f) => f.price)) - Math.min(...b.fares.map((f) => f.price))
  )[0];

  return (
    <div className="space-y-3">
      {flights.map((f) => {
        const minFare = f.fares.reduce((best, cur) => (cur.price < best.price ? cur : best));
        const isBest = f.id === cheapest.id;
        const isSelected = f.id === selectedId;

        return (
          <div
            key={f.id}
            className={`relative grid grid-cols-1 md:grid-cols-[90px_1.8fr_1fr_1fr_auto] gap-5 px-6 py-5 border rounded-2xl bg-surface-raised transition-all ${
              isSelected
                ? "border-plum shadow-raised ring-2 ring-plum/20"
                : isBest
                ? "border-plum/60 shadow-raised"
                : "border-hairline hover:shadow-raised hover:-translate-y-0.5"
            }`}
          >
            {isBest && (
              <span className="absolute -top-2.5 left-6 bg-plum text-bone font-mono text-[0.62rem] uppercase tracking-[0.12em] px-2 py-0.5 rounded">
                Agent pick · cheapest
              </span>
            )}

            <div>
              <div className="font-serif text-2xl leading-none">{f.depart}</div>
              <div className="font-mono text-[0.68rem] text-ink-muted mt-1 uppercase tracking-wide">
                {f.from} → {f.to}
              </div>
            </div>

            <div>
              <div className="font-medium">
                {f.carrier}{" "}
                <span className="font-mono text-xs text-ink-muted">
                  {f.carrierCode} {f.number}
                </span>
              </div>
              <div className="text-xs text-ink-muted font-mono mt-1">
                {f.duration} ·{" "}
                {f.stops === 0
                  ? "nonstop"
                  : `${f.stops} stop${f.stops > 1 ? "s" : ""}${
                      f.stopAirports ? " · via " + f.stopAirports.join(", ") : ""
                    }`}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {f.fares.map((fa) => (
                  <span
                    key={fa.cabin}
                    className="font-mono text-[0.68rem] px-2 py-0.5 rounded bg-bone-warm text-ink-soft"
                  >
                    {fa.label} · {fa.seatsLeft} left
                  </span>
                ))}
                {(f.provider === "skyscanner" || f.provider === "booking") && (
                  <span className="font-mono text-[0.66rem] px-2 py-0.5 rounded bg-jade/10 text-jade border border-jade/30">
                    live · {f.provider === "booking" ? "Booking.com" : "Skyscanner"}
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="font-serif text-2xl leading-none">{f.arrive}</div>
              <div className="font-mono text-[0.68rem] text-ink-muted mt-1 uppercase tracking-wide">
                Arrival
              </div>
            </div>

            <div>
              <div className="font-serif text-2xl leading-none">{money(minFare.price, minFare.currency)}</div>
              <div className="font-mono text-[0.68rem] text-ink-muted mt-1">from · one-way</div>
            </div>

            <button
              className="btn btn-primary justify-center"
              onClick={() => onSelect(f)}
              type="button"
            >
              {isSelected ? "Held ✓" : "Select"} <span className="arrow">→</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
