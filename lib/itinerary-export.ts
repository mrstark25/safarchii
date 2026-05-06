import type {
  Flight,
  Hotel,
  Intent,
  Itinerary,
  LocalPick,
  Train,
  Weather,
} from "./types";
import { getCity } from "./data";
import { money } from "./utils";

export interface ExportPayload {
  intent: Intent;
  itinerary: Itinerary;
  flight: Flight | null;
  train: Train | null;
  hotel: Hotel | null;
  weather: Weather | null;
  picks: LocalPick[];
}

const escapeHtml = (raw: unknown): string => {
  if (raw === null || raw === undefined) return "";
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const titleCase = (s: string): string =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

const fmtDate = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const tripTitle = (intent: Intent): string => {
  const dest = getCity(intent.destination)?.name || titleCase(intent.destination);
  return `${intent.days}-day ${dest} trip`;
};

const tripDateRange = (intent: Intent): string => {
  if (intent.startDate && intent.endDate) {
    return `${fmtDate(intent.startDate)} → ${fmtDate(intent.endDate)}`;
  }
  return `${intent.days} day${intent.days === 1 ? "" : "s"}`;
};

export function buildItineraryHtml(payload: ExportPayload): string {
  const { intent, itinerary, flight, hotel, picks } = payload;
  const destCity = getCity(intent.destination);
  const destName = destCity?.name || titleCase(intent.destination);
  const originName = titleCase(intent.origin);
  const title = tripTitle(intent);

  const totalEstimate = estimateTotal(payload);

  const headerMeta: Array<[string, string]> = [
    ["From", originName],
    ["To", `${destName}${destCity?.country ? ` · ${destCity.country}` : ""}`],
    ["Dates", tripDateRange(intent)],
    [
      "Party",
      intent.groupSize ? `${titleCase(intent.party)} · ${intent.groupSize}` : titleCase(intent.party),
    ],
    ["Budget", titleCase(intent.budget)],
    ["Transport", titleCase(intent.transport)],
  ];

  const flightBlock = flight ? renderFlight(flight) : "";
  const trainBlock = payload.train ? renderTrain(payload.train) : "";
  const hotelBlock = hotel ? renderHotel(hotel, intent.days) : "";
  const itineraryBlock = renderItinerary(itinerary);
  const picksBlock = picks?.length ? renderPicks(picks) : "";
  const summary = itinerary.summary ? `<p class="summary">${escapeHtml(itinerary.summary)}</p>` : "";
  const climateLine = payload.weather?.summary || destCity?.climate || "";
  const climate = climateLine
    ? `<div class="climate"><span class="kicker">${
        payload.weather ? (payload.weather.insideHorizon ? "Live forecast" : "Seasonal outlook") : "Climate"
      }</span>${escapeHtml(climateLine)}</div>`
    : "";
  const weatherBlock = payload.weather ? renderWeather(payload.weather) : "";
  const requests = intent.specialRequests?.length
    ? `<div class="requests"><span class="kicker">Notes</span>${intent.specialRequests
        .map((r) => `<span class="chip">${escapeHtml(r)}</span>`)
        .join("")}</div>`
    : "";

  const generatedAt = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)} · Safarchii</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400;9..144,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
  ${BASE_STYLES}
</style>
</head>
<body>
  <main class="page">
    <header class="hero">
      <div class="brand">
        <span class="dot"></span>
        <span class="brand-name">Safarchii</span>
        <span class="brand-tag">Itinerary</span>
      </div>
      <h1 class="title">${escapeHtml(title)}</h1>
      ${destCity?.tagline ? `<p class="tagline">${escapeHtml(destCity.tagline)}</p>` : ""}
      <dl class="meta">
        ${headerMeta
          .map(
            ([k, v]) => `
          <div class="meta-cell">
            <dt>${escapeHtml(k)}</dt>
            <dd>${escapeHtml(v)}</dd>
          </div>`
          )
          .join("")}
      </dl>
      ${requests}
      ${climate}
    </header>

    ${
      totalEstimate
        ? `<section class="totals">
        <div class="total-row">
          <span class="kicker">Estimated total</span>
          <span class="total-value">${escapeHtml(totalEstimate.label)}</span>
        </div>
        <div class="total-meta">${escapeHtml(totalEstimate.detail)}</div>
      </section>`
        : ""
    }

    ${weatherBlock}
    ${trainBlock}
    ${flightBlock}
    ${hotelBlock}

    <section class="block">
      <div class="block-head">
        <span class="kicker">Itinerary</span>
        <h2>Day by day</h2>
        ${summary}
      </div>
      ${itineraryBlock}
    </section>

    ${picksBlock}

    <footer class="foot">
      <div>Generated ${escapeHtml(generatedAt)}</div>
      <div>Safarchii · AI travel agent · safarchii.com</div>
    </footer>
  </main>
</body>
</html>`;
}

function renderFlight(flight: Flight): string {
  const cheapest = [...flight.fares].sort((a, b) => a.price - b.price)[0];
  const priceLabel = cheapest ? money(cheapest.price, cheapest.currency) : "";
  const stopsLabel = flight.stops === 0 ? "Nonstop" : `${flight.stops} stop${flight.stops === 1 ? "" : "s"}`;
  return `<section class="block">
    <div class="block-head">
      <span class="kicker">Outbound flight</span>
      <h2>${escapeHtml(flight.carrier)} ${escapeHtml(flight.carrierCode)}${escapeHtml(flight.number)}</h2>
    </div>
    <div class="card flight-card">
      <div class="flight-leg">
        <div class="time">${escapeHtml(flight.depart)}</div>
        <div class="airport">${escapeHtml(flight.from)}</div>
      </div>
      <div class="flight-line">
        <div class="line-label">${escapeHtml(flight.duration)} · ${escapeHtml(stopsLabel)}</div>
        <div class="line"></div>
        ${
          flight.stopAirports?.length
            ? `<div class="line-meta">via ${escapeHtml(flight.stopAirports.join(" · "))}</div>`
            : ""
        }
      </div>
      <div class="flight-leg right">
        <div class="time">${escapeHtml(flight.arrive)}</div>
        <div class="airport">${escapeHtml(flight.to)}</div>
      </div>
      <div class="flight-price">
        <span class="price-amount">${escapeHtml(priceLabel)}</span>
        ${cheapest ? `<span class="price-cabin">${escapeHtml(cheapest.label)}</span>` : ""}
      </div>
    </div>
  </section>`;
}

function renderWeather(w: Weather): string {
  if (!w.days.length) return "";
  const cells = w.days
    .slice(0, 10)
    .map((d) => {
      const wet = d.chanceOfRain >= 50;
      const rainColor = wet ? "#c0392b" : d.chanceOfRain >= 30 ? "#b07a18" : "#3a8b66";
      const icon = d.iconUrl
        ? `<img src="${escapeHtml(d.iconUrl)}" alt="${escapeHtml(d.condition)}" width="42" height="42" />`
        : `<div class="weather-icon-fallback"></div>`;
      return `<li class="weather-cell">
        <div class="weather-day">${escapeHtml(d.weekday)} · ${escapeHtml(d.date.slice(5))}</div>
        ${icon}
        <div class="weather-temps">${Math.round(d.maxC)}° <span>/ ${Math.round(d.minC)}°</span></div>
        <div class="weather-cond" title="${escapeHtml(d.condition)}">${escapeHtml(d.condition)}</div>
        <div class="weather-rain" style="color:${rainColor}">☂ ${d.chanceOfRain}%</div>
      </li>`;
    })
    .join("");
  return `<section class="block">
    <div class="block-head">
      <span class="kicker">${w.insideHorizon ? "Live forecast · OpenWeatherMap" : "Seasonal outlook · OpenWeatherMap"}</span>
      <h2>${escapeHtml(w.city)}${w.country ? ` <span class="weather-country">· ${escapeHtml(w.country)}</span>` : ""}</h2>
      <p class="summary">${escapeHtml(w.summary)}</p>
    </div>
    <ol class="weather-strip">${cells}</ol>
  </section>`;
}

function renderTrain(train: Train): string {
  const cheapest = [...train.fares].sort((a, b) => a.price - b.price)[0];
  return `<section class="block">
    <div class="block-head">
      <span class="kicker">Train · IRCTC</span>
      <h2>${escapeHtml(train.name)} <span class="train-num">#${escapeHtml(train.number)}</span></h2>
    </div>
    <div class="card flight-card">
      <div class="flight-leg">
        <div class="time">${escapeHtml(train.depart)}</div>
        <div class="airport">${escapeHtml(train.fromCode)}</div>
        <div class="station">${escapeHtml(train.fromStation)}</div>
      </div>
      <div class="flight-line">
        <div class="line-label">${escapeHtml(train.duration)} · ${escapeHtml(train.daysOfRun)}</div>
        <div class="line"></div>
      </div>
      <div class="flight-leg right">
        <div class="time">${escapeHtml(train.arrive)}</div>
        <div class="airport">${escapeHtml(train.toCode)}</div>
        <div class="station">${escapeHtml(train.toStation)}</div>
      </div>
      <div class="flight-price">
        <span class="price-amount">${escapeHtml(money(cheapest.price, cheapest.currency))}</span>
        ${cheapest ? `<span class="price-cabin">${escapeHtml(cheapest.cls)} · ${escapeHtml(cheapest.label)}</span>` : ""}
      </div>
    </div>
  </section>`;
}

function renderHotel(hotel: Hotel, nights: number): string {
  const total = hotel.pricePerNight * nights;
  return `<section class="block">
    <div class="block-head">
      <span class="kicker">Stay · ${nights} night${nights === 1 ? "" : "s"}</span>
      <h2>${escapeHtml(hotel.name)}</h2>
    </div>
    <div class="card hotel-card">
      <div class="hotel-body">
        <div class="hotel-area">${escapeHtml(hotel.area)} · ${escapeHtml(hotel.rating.toFixed(1))}★ · ${escapeHtml(
    String(hotel.reviews)
  )} reviews</div>
        ${
          hotel.tags?.length
            ? `<div class="tags">${hotel.tags.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}</div>`
            : ""
        }
        ${
          hotel.walkTo?.length
            ? `<div class="walk">Walk to · ${hotel.walkTo.map((w) => escapeHtml(w)).join(" · ")}</div>`
            : ""
        }
      </div>
      <div class="hotel-price">
        <span class="price-amount">${escapeHtml(money(hotel.pricePerNight, hotel.currency))}</span>
        <span class="price-cabin">/ night</span>
        <div class="price-total">${escapeHtml(money(total, hotel.currency))} total</div>
      </div>
    </div>
  </section>`;
}

function renderItinerary(itinerary: Itinerary): string {
  return itinerary.days
    .map((day, i) => {
      const events = day.events.length
        ? day.events
            .map(
              (ev) => `
            <div class="event">
              <div class="event-time">
                <div class="time">${escapeHtml(ev.time)}</div>
                <div class="duration">${escapeHtml(ev.duration)}</div>
              </div>
              <div class="event-body">
                <div class="event-title">${escapeHtml(ev.title)}</div>
                ${ev.note ? `<div class="event-note">${escapeHtml(ev.note)}</div>` : ""}
                <div class="event-meta">
                  <span class="chip subtle">${escapeHtml(ev.category)}</span>
                  <span class="cost">${
                    ev.cost ? escapeHtml(money(ev.cost, ev.currency || "INR")) + " / group" : "Free"
                  }</span>
                </div>
              </div>
            </div>`
            )
            .join("")
        : `<div class="event-empty">Free day — slow walks, long lunches, no plans.</div>`;
      return `<article class="day">
        <div class="day-head">
          <span class="day-num">Day ${i + 1}</span>
          <h3>${escapeHtml(day.label)}</h3>
        </div>
        <div class="events">${events}</div>
      </article>`;
    })
    .join("");
}

function renderPicks(picks: LocalPick[]): string {
  return `<section class="block">
    <div class="block-head">
      <span class="kicker">Local picks</span>
      <h2>Where the agent would actually go</h2>
    </div>
    <div class="picks">
      ${picks
        .map(
          (p) => `
        <div class="pick">
          <span class="chip subtle">${escapeHtml(p.cat)}</span>
          <div class="pick-title">${escapeHtml(p.title)}</div>
          <div class="pick-blurb">${escapeHtml(p.blurb)}</div>
        </div>`
        )
        .join("")}
    </div>
  </section>`;
}

function estimateTotal(p: ExportPayload): { label: string; detail: string } | null {
  if (!p.flight && !p.train && !p.hotel) return null;
  const flightFare = p.flight ? [...p.flight.fares].sort((a, b) => a.price - b.price)[0] : null;
  const trainFare = p.train ? [...p.train.fares].sort((a, b) => a.price - b.price)[0] : null;
  const hotelTotal = p.hotel ? p.hotel.pricePerNight * p.intent.days : 0;
  const flightTotal = flightFare ? flightFare.price : 0;
  const trainTotal = trainFare ? trainFare.price : 0;
  const currency =
    flightFare?.currency || trainFare?.currency || p.hotel?.currency || "INR";
  const total = flightTotal + trainTotal + hotelTotal;
  if (!total) return null;
  const parts: string[] = [];
  if (flightFare) parts.push(`Flight ${money(flightFare.price, currency)}`);
  if (trainFare) parts.push(`Train ${money(trainFare.price, currency)} (${p.train?.fares[0]?.cls})`);
  if (p.hotel) parts.push(`Hotel ${money(hotelTotal, currency)} (${p.intent.days} nights)`);
  return { label: money(total, currency), detail: parts.join(" · ") };
}

const BASE_STYLES = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: #fbf7f0;
    color: #1a1625;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    max-width: 880px;
    margin: 0 auto;
    padding: 56px 48px 80px;
    background: #fbf7f0;
  }
  .kicker {
    display: inline-block;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #6b5e7a;
    margin-bottom: 6px;
  }
  .hero {
    border-bottom: 1px solid #e5dfd2;
    padding-bottom: 36px;
    margin-bottom: 36px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.18em;
    color: #6b5e7a;
    margin-bottom: 28px;
  }
  .brand .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #c2185b;
  }
  .brand-name { color: #1a1625; font-weight: 600; }
  .brand-tag { color: #6b5e7a; }
  .title {
    font-family: 'Fraunces', 'Cormorant Garamond', serif;
    font-weight: 420;
    font-size: clamp(2.4rem, 1.5rem + 3vw, 3.6rem);
    letter-spacing: -0.02em;
    line-height: 1.02;
    margin: 0 0 14px;
    color: #1a1625;
  }
  .tagline {
    font-family: 'Fraunces', serif;
    font-size: 1.2rem;
    color: #4a4458;
    font-style: italic;
    margin: 0 0 28px;
    max-width: 60ch;
  }
  .meta {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px 28px;
    margin: 0 0 22px;
  }
  .meta-cell { margin: 0; }
  .meta dt {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #8a7e9a;
    margin-bottom: 4px;
  }
  .meta dd {
    margin: 0;
    font-family: 'Fraunces', serif;
    font-size: 1.05rem;
    color: #1a1625;
  }
  .climate, .requests {
    margin-top: 18px;
    font-size: 0.92rem;
    color: #4a4458;
  }
  .climate { font-family: 'JetBrains Mono', monospace; font-size: 0.78rem; line-height: 1.5; }
  .requests { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .chip {
    display: inline-block;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    padding: 3px 9px;
    border: 1px solid #e5dfd2;
    border-radius: 999px;
    background: #fff;
    color: #4a4458;
    margin: 2px 0;
  }
  .chip.subtle { background: #f3eee2; border-color: transparent; }
  .totals {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 18px 24px;
    background: #1a1625;
    color: #f3eee2;
    border-radius: 16px;
    margin-bottom: 36px;
  }
  .totals .kicker { color: #c8b8d4; margin: 0 0 4px; display: block; }
  .total-value {
    font-family: 'Fraunces', serif;
    font-size: 1.9rem;
    color: #fff;
  }
  .total-meta {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #c8b8d4;
    text-align: right;
  }
  .block { margin-bottom: 40px; }
  .block-head { margin-bottom: 16px; }
  .block-head h2 {
    font-family: 'Fraunces', serif;
    font-weight: 420;
    font-size: 1.7rem;
    letter-spacing: -0.01em;
    margin: 0;
    color: #1a1625;
  }
  .summary {
    margin: 8px 0 0;
    font-family: 'Fraunces', serif;
    font-style: italic;
    color: #4a4458;
  }
  .card {
    background: #fff;
    border: 1px solid #e5dfd2;
    border-radius: 18px;
    padding: 22px;
  }
  .flight-card {
    display: grid;
    grid-template-columns: auto 1fr auto auto;
    align-items: center;
    gap: 28px;
  }
  .flight-leg .time {
    font-family: 'Fraunces', serif;
    font-size: 1.7rem;
    color: #1a1625;
  }
  .flight-leg .airport {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.18em;
    color: #6b5e7a;
  }
  .flight-leg .station {
    font-size: 0.78rem;
    color: #4a4458;
    margin-top: 4px;
    max-width: 18ch;
  }
  .train-num {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78em;
    color: #6b5e7a;
    margin-left: 6px;
  }
  .weather-country {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7em;
    color: #6b5e7a;
    margin-left: 4px;
  }
  .weather-strip {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: 1px;
    background: #ece6d6;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid #ece6d6;
  }
  .weather-cell {
    background: #fff;
    padding: 10px 8px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    page-break-inside: avoid;
  }
  .weather-cell img {
    width: 42px;
    height: 42px;
  }
  .weather-icon-fallback {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #f3eee2;
  }
  .weather-day {
    font-family: 'JetBrains Mono', monospace;
    font-size: 9.5px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #6b5e7a;
  }
  .weather-temps {
    font-family: 'Fraunces', serif;
    font-size: 1rem;
    color: #1a1625;
  }
  .weather-temps span {
    color: #8a7e9a;
    font-size: 0.85em;
  }
  .weather-cond {
    font-family: 'JetBrains Mono', monospace;
    font-size: 9.5px;
    color: #6b5e7a;
    max-width: 14ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .weather-rain {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-variant-numeric: tabular-nums;
  }
  .flight-leg.right { text-align: right; }
  .flight-line { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .flight-line .line {
    height: 1px;
    width: 100%;
    background: linear-gradient(to right, transparent, #c8b8d4, transparent);
  }
  .line-label, .line-meta {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #6b5e7a;
  }
  .flight-price, .hotel-price { text-align: right; }
  .price-amount {
    font-family: 'Fraunces', serif;
    font-size: 1.5rem;
    color: #1a1625;
    display: block;
  }
  .price-cabin {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #6b5e7a;
    text-transform: uppercase;
    letter-spacing: 0.14em;
  }
  .price-total {
    margin-top: 6px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #4a4458;
  }
  .hotel-card {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 24px;
    align-items: start;
  }
  .hotel-area {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    color: #6b5e7a;
    margin-bottom: 10px;
  }
  .tags { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; }
  .walk {
    font-size: 0.9rem;
    color: #4a4458;
    font-family: 'Fraunces', serif;
    font-style: italic;
  }
  .day {
    margin-bottom: 28px;
    page-break-inside: avoid;
  }
  .day-head {
    display: flex;
    align-items: baseline;
    gap: 16px;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e5dfd2;
  }
  .day-num {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #c2185b;
    background: #fce7f0;
    padding: 4px 10px;
    border-radius: 6px;
    flex-shrink: 0;
  }
  .day-head h3 {
    margin: 0;
    font-family: 'Fraunces', serif;
    font-weight: 420;
    font-size: 1.45rem;
    color: #1a1625;
  }
  .events { display: flex; flex-direction: column; gap: 10px; }
  .event {
    display: grid;
    grid-template-columns: 96px 1fr;
    gap: 18px;
    padding: 16px 18px;
    background: #fff;
    border: 1px solid #ece6d6;
    border-radius: 14px;
    page-break-inside: avoid;
  }
  .event-time .time {
    font-family: 'Fraunces', serif;
    font-size: 1.4rem;
    color: #c2185b;
    line-height: 1;
  }
  .event-time .duration {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: #8a7e9a;
    margin-top: 6px;
  }
  .event-title {
    font-family: 'Fraunces', serif;
    font-size: 1.18rem;
    color: #1a1625;
    margin-bottom: 4px;
  }
  .event-note {
    font-size: 0.92rem;
    color: #4a4458;
    margin-bottom: 8px;
    line-height: 1.55;
  }
  .event-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #6b5e7a;
  }
  .event-empty {
    padding: 22px;
    background: #fff;
    border: 1px dashed #d4cab8;
    border-radius: 14px;
    font-family: 'Fraunces', serif;
    font-style: italic;
    color: #4a4458;
  }
  .picks {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
  }
  .pick {
    padding: 16px 18px;
    background: #fff;
    border: 1px solid #ece6d6;
    border-radius: 14px;
  }
  .pick .chip { margin-bottom: 8px; }
  .pick-title {
    font-family: 'Fraunces', serif;
    font-size: 1.1rem;
    color: #1a1625;
    margin-bottom: 4px;
  }
  .pick-blurb {
    font-size: 0.9rem;
    color: #4a4458;
    line-height: 1.5;
  }
  .foot {
    margin-top: 60px;
    padding-top: 22px;
    border-top: 1px solid #e5dfd2;
    display: flex;
    justify-content: space-between;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #8a7e9a;
  }

  @media (max-width: 640px) {
    .page { padding: 32px 22px 48px; }
    .meta { grid-template-columns: repeat(2, 1fr); }
    .flight-card { grid-template-columns: 1fr; gap: 14px; text-align: left; }
    .flight-leg.right { text-align: left; }
    .hotel-card { grid-template-columns: 1fr; }
    .picks { grid-template-columns: 1fr; }
  }

  @media print {
    body { background: #fff; }
    .page { padding: 24px 0; max-width: none; }
    .totals { background: #1a1625 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .day, .event, .pick { page-break-inside: avoid; }
    .block-head h2, .day-head h3 { break-after: avoid; }
    .foot { page-break-before: avoid; }
  }
`;

const slug = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "trip";

export function buildFilename(intent: Intent, ext: "html" | "pdf"): string {
  const dest = slug(getCity(intent.destination)?.name || intent.destination);
  const today = new Date().toISOString().slice(0, 10);
  return `safarchii-${dest}-${intent.days}d-${today}.${ext}`;
}

export function downloadHtml(payload: ExportPayload): void {
  const html = buildItineraryHtml(payload);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = buildFilename(payload.intent, "html");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printAsPdf(payload: ExportPayload): void {
  const html = buildItineraryHtml(payload);
  const printWindow = window.open("", "_blank", "noopener,noreferrer,width=900,height=1000");
  if (!printWindow) {
    downloadHtml(payload);
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  const trigger = () => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch {
      // user cancelled or browser blocked
    }
  };
  if (printWindow.document.readyState === "complete") {
    setTimeout(trigger, 350);
  } else {
    printWindow.addEventListener("load", () => setTimeout(trigger, 350));
  }
}

export function buildPlainTextSummary(payload: ExportPayload): string {
  const { intent, itinerary, flight, hotel } = payload;
  const destName = getCity(intent.destination)?.name || titleCase(intent.destination);
  const lines: string[] = [];
  lines.push(`${tripTitle(intent)} · Safarchii`);
  lines.push(`From ${titleCase(intent.origin)} to ${destName} · ${tripDateRange(intent)}`);
  if (payload.weather?.summary) {
    lines.push(`Weather · ${payload.weather.summary}`);
  }
  lines.push("");
  if (payload.train) {
    const cheapest = [...payload.train.fares].sort((a, b) => a.price - b.price)[0];
    lines.push(
      `🚆 ${payload.train.name} #${payload.train.number} · ${payload.train.depart} ${payload.train.fromCode} → ${payload.train.arrive} ${payload.train.toCode}${
        cheapest ? ` · ${money(cheapest.price, cheapest.currency)} (${cheapest.cls})` : ""
      }`,
    );
  }
  if (flight) {
    const cheapest = [...flight.fares].sort((a, b) => a.price - b.price)[0];
    lines.push(
      `✈︎ ${flight.carrier} ${flight.carrierCode}${flight.number} · ${flight.depart} ${flight.from} → ${flight.arrive} ${flight.to}${
        cheapest ? ` · ${money(cheapest.price, cheapest.currency)}` : ""
      }`
    );
  }
  if (hotel) {
    lines.push(`🏨 ${hotel.name} · ${hotel.area} · ${money(hotel.pricePerNight, hotel.currency)}/night`);
  }
  lines.push("");
  itinerary.days.forEach((d, i) => {
    lines.push(`Day ${i + 1} · ${d.label}`);
    if (!d.events.length) {
      lines.push("  Free day");
    } else {
      for (const ev of d.events) {
        lines.push(`  ${ev.time}  ${ev.title}${ev.note ? ` — ${ev.note}` : ""}`);
      }
    }
    lines.push("");
  });
  lines.push("Made with Safarchii · safarchii.com");
  return lines.join("\n");
}

export interface ShareResult {
  ok: boolean;
  method: "share" | "clipboard" | "download";
  message: string;
}

export async function shareItinerary(payload: ExportPayload): Promise<ShareResult> {
  const text = buildPlainTextSummary(payload);
  const title = `${tripTitle(payload.intent)} · Safarchii`;
  const html = buildItineraryHtml(payload);

  const nav = typeof navigator !== "undefined" ? navigator : null;

  // Prefer file share when supported (mobile share sheet attaches the HTML doc).
  if (nav && "share" in nav && "canShare" in nav) {
    try {
      const file = new File([html], buildFilename(payload.intent, "html"), {
        type: "text/html",
      });
      const data: ShareData = { title, text, files: [file] };
      if (typeof nav.canShare === "function" && nav.canShare(data)) {
        await nav.share(data);
        return { ok: true, method: "share", message: "Shared" };
      }
    } catch (err) {
      if (isAbortError(err)) {
        return { ok: false, method: "share", message: "Share cancelled" };
      }
    }
  }

  // Fall back to text-only share (desktop Safari / partial support).
  if (nav && "share" in nav) {
    try {
      await nav.share({ title, text });
      return { ok: true, method: "share", message: "Shared" };
    } catch (err) {
      if (isAbortError(err)) {
        return { ok: false, method: "share", message: "Share cancelled" };
      }
    }
  }

  // Clipboard fallback.
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(text);
      return { ok: true, method: "clipboard", message: "Copied summary to clipboard" };
    } catch {
      // fall through
    }
  }

  // Last resort — download the HTML so the user can attach/share it manually.
  downloadHtml(payload);
  return { ok: true, method: "download", message: "Downloaded — share the file manually" };
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && (err.name === "AbortError" || err.name === "NotAllowedError");
}
