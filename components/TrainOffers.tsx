"use client";

import type { Train, Intent } from "@/lib/types";
import { money } from "@/lib/utils";

interface Props {
  trains: Train[];
  intent: Intent;
  onSelect: (t: Train) => void;
  selectedId?: string;
}

export function TrainOffers({ trains, onSelect, selectedId }: Props) {
  if (!trains.length) return null;

  const cheapest = [...trains].sort(
    (a, b) =>
      Math.min(...a.fares.map((f) => f.price)) -
      Math.min(...b.fares.map((f) => f.price)),
  )[0];

  return (
    <div className="space-y-3">
      {trains.map((t) => {
        const minFare = t.fares.reduce((best, cur) =>
          cur.price < best.price ? cur : best,
        );
        const isBest = t.id === cheapest.id;
        const isSelected = t.id === selectedId;

        return (
          <div
            key={t.id}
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
              <div className="font-serif text-2xl leading-none">{t.depart}</div>
              <div className="font-mono text-[0.68rem] text-ink-muted mt-1 uppercase tracking-wide">
                {t.fromCode} → {t.toCode}
              </div>
            </div>

            <div>
              <div className="font-medium">
                {t.name}{" "}
                <span className="font-mono text-xs text-ink-muted">#{t.number}</span>
              </div>
              <div className="text-xs text-ink-muted font-mono mt-1">
                {t.duration} · {t.fromStation} → {t.toStation}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {t.fares.map((fa) => (
                  <span
                    key={fa.cls}
                    className="font-mono text-[0.68rem] px-2 py-0.5 rounded bg-bone-warm text-ink-soft"
                  >
                    {fa.cls} · {fa.available} avail
                  </span>
                ))}
                <span className="font-mono text-[0.66rem] px-2 py-0.5 rounded bg-saffron/15 text-ink-soft border border-saffron/30">
                  IRCTC · {t.daysOfRun}
                </span>
              </div>
            </div>

            <div>
              <div className="font-serif text-2xl leading-none">{t.arrive}</div>
              <div className="font-mono text-[0.68rem] text-ink-muted mt-1 uppercase tracking-wide">
                Arrival
              </div>
            </div>

            <div>
              <div className="font-serif text-2xl leading-none">
                {money(minFare.price, minFare.currency)}
              </div>
              <div className="font-mono text-[0.68rem] text-ink-muted mt-1">
                from · {minFare.cls}
              </div>
            </div>

            <button
              className="btn btn-primary justify-center"
              onClick={() => onSelect(t)}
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
