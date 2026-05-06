"use client";

import type { Weather, WeatherDay } from "@/lib/types";

interface Props {
  weather: Weather;
}

export function WeatherStrip({ weather }: Props) {
  if (!weather.days.length) return null;
  const days = weather.days.slice(0, 10);

  return (
    <section className="mb-6 mt-2 rounded-2xl bg-surface-raised border border-hairline overflow-hidden">
      <header className="flex items-baseline justify-between gap-4 px-5 py-4 border-b border-hairline">
        <div>
          <div className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-muted mb-0.5">
            {weather.insideHorizon ? "Live forecast · OpenWeatherMap" : "Seasonal outlook · OpenWeatherMap"}
          </div>
          <div className="font-serif text-xl text-ink leading-tight">
            {weather.city}
            {weather.region && weather.region !== weather.city ? `, ${weather.region}` : ""}
            <span className="text-ink-muted"> · {weather.country}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink-muted">Local time</div>
          <div className="font-mono text-sm text-ink-soft">{formatLocal(weather.localtime)}</div>
        </div>
      </header>

      <p className="px-5 pt-3 pb-1 text-sm text-ink-soft leading-relaxed">{weather.summary}</p>

      <ol className="grid grid-flow-col auto-cols-[minmax(112px,1fr)] gap-px bg-hairline overflow-x-auto px-px pb-px">
        {days.map((d) => (
          <DayCell key={d.date} day={d} />
        ))}
      </ol>
    </section>
  );
}

function DayCell({ day }: { day: WeatherDay }) {
  const wet = day.chanceOfRain >= 50;
  return (
    <li className="bg-surface-raised px-3 py-3 flex flex-col items-center gap-1.5 text-center">
      <div className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink-muted">
        {day.weekday} · {day.date.slice(5)}
      </div>
      {day.iconUrl ? (
        <img
          src={day.iconUrl}
          alt={day.condition}
          width={48}
          height={48}
          loading="lazy"
          className="w-12 h-12"
        />
      ) : (
        <div className="w-12 h-12 rounded-full bg-bone-warm" />
      )}
      <div className="font-serif text-base leading-none">
        <span className="text-ink">{Math.round(day.maxC)}°</span>{" "}
        <span className="text-ink-muted text-sm">/ {Math.round(day.minC)}°</span>
      </div>
      <div className="font-mono text-[0.62rem] text-ink-muted truncate max-w-[14ch]" title={day.condition}>
        {day.condition}
      </div>
      <div
        className={`font-mono text-[0.62rem] tabular-nums ${
          wet ? "text-crimson" : day.chanceOfRain >= 30 ? "text-saffron" : "text-jade"
        }`}
      >
        ☂ {day.chanceOfRain}%
      </div>
    </li>
  );
}

function formatLocal(localtime: string): string {
  // Provider returns "2026-04-26 18:42" — show "Sun · 18:42".
  const m = localtime.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/);
  if (!m) return localtime || "—";
  const d = new Date(`${m[1]}T00:00:00Z`);
  if (!Number.isFinite(d.getTime())) return localtime;
  const wd = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
  return `${wd} · ${m[2]}`;
}
