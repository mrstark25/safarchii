"use client";

import type { Hotel, Intent } from "@/lib/types";
import { money } from "@/lib/utils";

interface Props {
  hotels: Hotel[];
  intent: Intent;
  onSelect: (h: Hotel) => void;
  selectedId?: string;
}

export function HotelGrid({ hotels, onSelect, selectedId }: Props) {
  if (!hotels.length) {
    return (
      <div className="bg-gradient-to-br from-bone-warm to-surface-raised border border-hairline rounded-3xl p-8">
        <div className="font-mono text-xs uppercase tracking-widest text-crimson mb-2">
          Stays · sourcing live
        </div>
        <h3 className="font-serif text-2xl mb-3">No stays came back for this search.</h3>
        <p className="text-ink-soft leading-relaxed max-w-[60ch]">
          Try a nearby city or a different date window — or click the primary book button at the
          bottom to open Booking.com directly with your brief.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {hotels.map((h) => {
        const selected = h.id === selectedId;
        const isLive = h.provider === "booking";
        return (
          <button
            key={h.id}
            onClick={() => onSelect(h)}
            type="button"
            className={`group text-left bg-surface-raised border rounded-3xl overflow-hidden shadow-soft transition hover:-translate-y-1 hover:shadow-raised ${
              selected ? "border-plum ring-2 ring-plum/20" : "border-hairline"
            }`}
          >
            <div
              className="aspect-[16/10] relative overflow-hidden"
              style={{ background: h.image }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-black/40" />
              <div className="absolute top-4 left-4 bg-white/90 text-ink font-mono text-[0.66rem] uppercase tracking-[0.08em] px-2 py-1 rounded">
                {h.rating ? `${h.rating.toFixed(1)} ★` : "—"}{h.reviews ? ` · ${h.reviews}` : ""}
              </div>
              {isLive && (
                <div className="absolute top-4 right-4 bg-jade/90 text-ink font-mono text-[0.62rem] uppercase tracking-widest px-2 py-1 rounded">
                  live · Booking
                </div>
              )}
              <div className="absolute bottom-4 right-4 text-bone">
                <div className="font-serif text-2xl drop-shadow-lg">
                  {h.pricePerNight ? money(h.pricePerNight, h.currency) : "—"}
                </div>
                <div className="font-mono text-[0.68rem] opacity-90">per night</div>
              </div>
              {selected && (
                <div className="absolute bottom-4 left-4 bg-plum text-bone font-mono text-[0.62rem] uppercase tracking-widest px-2 py-1 rounded">
                  selected
                </div>
              )}
            </div>

            <div className="p-5 flex flex-col gap-2">
              <div className="font-serif text-2xl leading-tight">{h.name}</div>
              <div className="font-mono text-xs uppercase tracking-wide text-ink-muted">{h.area}</div>
              {h.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {h.tags.map((t) => (
                    <span key={t} className="text-xs text-ink-soft bg-bone-warm px-2 py-0.5 rounded-full">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
