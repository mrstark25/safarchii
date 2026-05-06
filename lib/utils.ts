import type {
  Flight,
  Hotel,
  Intent,
  Itinerary,
  ItineraryDay,
  Party,
  Budget,
  Train,
  Transport,
} from "./types";
import {
  DEFAULT_INTENT,
  EXPERIENCES,
  FLIGHTS,
  HOTELS,
  TRAINS,
  getIrctcStation,
  synthFlights,
  synthHotels,
  synthTrains,
  getCity,
} from "./data";

// ──────────────────────────────────────────────────────────
// Money formatter
// ──────────────────────────────────────────────────────────

/**
 * Format `amount` as a currency string.
 * Default is USD. Accepts any ISO 4217 code.
 * Falls back to plain number formatting if Intl can't handle the currency.
 */
export function money(amount: number, currency = "INR"): string {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString(locale)}`;
  }
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

// ──────────────────────────────────────────────────────────
// Fallback parser (when Groq unavailable)
// ──────────────────────────────────────────────────────────

const DEST_RX: Array<[RegExp, string]> = [
  [/\bparis\b/i, "paris"],
  [/\btokyo\b/i, "tokyo"],
  [/\bnew[\s-]?york|\bnyc\b/i, "new york"],
  [/\blondon\b/i, "london"],
  [/\bbali|ubud|canggu|seminyak\b/i, "bali"],
  [/\bbangkok\b/i, "bangkok"],
  [/\blisbon\b/i, "lisbon"],
  [/\bistanbul\b/i, "istanbul"],
  [/\bdubai\b/i, "dubai"],
  [/\bsingapore\b/i, "singapore"],
  [/\bbarcelona\b/i, "barcelona"],
  [/\brome\b/i, "rome"],
  [/\bamsterdam\b/i, "amsterdam"],
  [/\bberlin\b/i, "berlin"],
  [/\bsan[\s-]?francisco|sfo\b/i, "san francisco"],
  [/\bdelhi\b/i, "delhi"],
  [/\bgoa\b/i, "goa"],
  [/\bgangtok\b/i, "gangtok"],
];

const BUDGET_RX: Array<[RegExp, Budget]> = [
  [/\bcheap|budget|saver|affordable\b/i, "low"],
  [/\bmid[- ]?range|comfortable\b/i, "mid"],
  [/\bluxury|premium|splurge|5[- ]?star\b/i, "high"],
];

const PARTY_RX: Array<[RegExp, Party]> = [
  [/\bfamily|kids|parents\b/i, "family"],
  [/\bsolo\b/i, "solo"],
  [/\bcouple|honeymoon\b/i, "couple"],
  [/\bfriends|group\b/i, "friends"],
];

const TRANSPORT_RX: Array<[RegExp, Transport]> = [
  [/\bflight|fly|flights|air\b/i, "flight"],
  [/\btrain|rail|railway|irctc|rajdhani|shatabdi|vande\s*bharat|tejas\b/i, "train"],
  [/\broad|drive|car\b/i, "road"],
];

/** Cheap-keyword routing: when present, default transport=train (IRCTC). */
const CHEAP_RX = /\bcheap|cheapest|low[- ]?cost|budget|saver|affordable|low[- ]?budget\b/i;

const ORIGIN_RX: Array<[RegExp, string]> = [
  [/\bfrom\s+london\b/i, "london"],
  [/\bfrom\s+(new[\s-]?york|nyc)\b/i, "new york"],
  [/\bfrom\s+paris\b/i, "paris"],
  [/\bfrom\s+tokyo\b/i, "tokyo"],
  [/\bfrom\s+dubai\b/i, "dubai"],
  [/\bfrom\s+singapore\b/i, "singapore"],
  [/\bfrom\s+mumbai\b/i, "mumbai"],
  [/\bfrom\s+delhi\b/i, "delhi"],
  [/\bfrom\s+(bangalore|bengaluru)\b/i, "bangalore"],
  [/\bfrom\s+kolkata\b/i, "kolkata"],
  [/\bfrom\s+berlin\b/i, "berlin"],
  [/\bfrom\s+amsterdam\b/i, "amsterdam"],
  [/\bfrom\s+(san[\s-]?francisco|sfo)\b/i, "san francisco"],
];

const ORIGIN_CATCHALL = /\bfrom\s+([a-zA-Z][a-zA-Z\s]{2,20}?)(?:\s+(?:with|to|and|on|for|in|via|by)\b|[,.]|$)/i;
const DEST_CATCHALL = /\b(?:trip|travel|vacation|holiday|visit|weekend|break|getaway)\s+(?:to|in)\s+([a-zA-Z][a-zA-Z\s]{2,25}?)(?:\s+(?:from|with|for|on|by|via)\b|[,.]|$)/i;

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9,
  september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

function parseDateTokens(raw: string): string[] {
  const iso = raw.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/g);
  if (iso) return iso;
  const out: string[] = [];
  const re = /\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-zA-Z]+)(?:\s*,?\s*(20\d{2}))?\b|\b([a-zA-Z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(20\d{2})?\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    const day = Number(m[1] || m[5]);
    const monthKey = (m[2] || m[4] || "").toLowerCase();
    const month = MONTHS[monthKey];
    const year = Number(m[3] || m[6]) || new Date().getFullYear();
    if (month && day >= 1 && day <= 31) {
      out.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
    }
  }
  return out;
}

function daysBetween(a: string, b: string): number {
  const d1 = new Date(a).getTime();
  const d2 = new Date(b).getTime();
  if (!Number.isFinite(d1) || !Number.isFinite(d2)) return 0;
  return Math.max(1, Math.round((d2 - d1) / 86_400_000) + 1);
}

export function mockParseIntent(raw: string): Intent {
  const out: Intent = {
    raw,
    ...DEFAULT_INTENT,
    specialRequests: [],
    confidence: 0.5,
  };
  let destMatched = false;
  for (const [rx, v] of DEST_RX) if (rx.test(raw)) { out.destination = v; destMatched = true; break; }
  if (!destMatched) {
    const dm = raw.match(DEST_CATCHALL);
    if (dm?.[1]) out.destination = dm[1].toLowerCase().trim();
  }
  for (const [rx, v] of BUDGET_RX) if (rx.test(raw)) { out.budget = v; break; }
  for (const [rx, v] of PARTY_RX) if (rx.test(raw)) { out.party = v; break; }

  // Transport routing rules:
  //   1. Explicit "flight"/"train"/"road" wins.
  //   2. Otherwise "cheap"/"budget"/"saver" → train (IRCTC).
  //   3. Otherwise default = flight.
  let transportSet = false;
  for (const [rx, v] of TRANSPORT_RX) if (rx.test(raw)) { out.transport = v; transportSet = true; break; }
  if (!transportSet && CHEAP_RX.test(raw)) {
    out.transport = "train";
    out.budget = "low";
  }

  let originMatched = false;
  for (const [rx, v] of ORIGIN_RX) if (rx.test(raw)) { out.origin = v; originMatched = true; break; }
  if (!originMatched) {
    const cm = raw.match(ORIGIN_CATCHALL);
    if (cm?.[1]) out.origin = cm[1].toLowerCase().trim();
  }

  const dm = raw.match(/\b(\d+)[- ]?(?:day|night)/i);
  if (dm) out.days = Math.max(1, Math.min(30, Number(dm[1])));

  const dates = parseDateTokens(raw);
  if (dates.length >= 1) out.startDate = dates[0];
  if (dates.length >= 2) {
    out.endDate = dates[1];
    out.days = Math.max(1, Math.min(30, daysBetween(dates[0], dates[1])));
  }

  const gs = raw.match(/\b(\d+)\s+(?:friends?|people|pax|of us|guys|travellers?|travelers?)\b|\bgroup of\s+(\d+)\b|\bfamily of\s+(\d+)\b/i);
  if (gs) out.groupSize = Number(gs[1] || gs[2] || gs[3]);

  return out;
}

// ──────────────────────────────────────────────────────────
// Normalize Groq's output
// ──────────────────────────────────────────────────────────

function slugify(s: unknown): string {
  if (typeof s !== "string") return "";
  return s.toLowerCase().trim().replace(/^[^a-z]+|[^a-z]+$/g, "").replace(/\s+/g, " ");
}

const VALID_PARTY = new Set<Party>(["solo", "couple", "family", "friends"]);
const VALID_BUDGET = new Set<Budget>(["low", "mid", "high"]);
const VALID_TRANSPORT = new Set<Transport>(["train", "flight", "road"]);

export function normalizeIntent(raw: string, ai: Partial<Intent>): Intent {
  const isoDate = (s: unknown): string | undefined =>
    typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined;
  const startDate = isoDate(ai.startDate);
  const endDate = isoDate(ai.endDate);
  const derivedDays = startDate && endDate ? daysBetween(startDate, endDate) : 0;

  const destination = slugify(ai.destination) || DEFAULT_INTENT.destination;
  const origin = slugify(ai.origin) || DEFAULT_INTENT.origin;

  const party = VALID_PARTY.has(ai.party as Party) ? (ai.party as Party) : DEFAULT_INTENT.party;
  const budget = VALID_BUDGET.has(ai.budget as Budget) ? (ai.budget as Budget) : DEFAULT_INTENT.budget;
  const transport = VALID_TRANSPORT.has(ai.transport as Transport)
    ? (ai.transport as Transport)
    : DEFAULT_INTENT.transport;

  const result: Intent = {
    raw,
    destination,
    origin,
    days: Math.max(1, Math.min(30, derivedDays || Number(ai.days) || DEFAULT_INTENT.days)),
    party,
    budget,
    transport,
    specialRequests: Array.isArray(ai.specialRequests) ? ai.specialRequests : [],
    confidence: Number(ai.confidence) || 0,
  };
  if (startDate) result.startDate = startDate;
  if (endDate) result.endDate = endDate;
  if (typeof ai.groupSize === "number" && ai.groupSize > 0) {
    result.groupSize = Math.floor(ai.groupSize);
  }
  return result;
}

// ──────────────────────────────────────────────────────────
// Search — flights + hotels
// ──────────────────────────────────────────────────────────

export function searchFlights(origin: string, destination: string): Flight[] {
  const key = `${origin}-${destination}`;
  if (FLIGHTS[key]) return FLIGHTS[key];

  // Attempt to synthesise a plausible set using the city's first airport
  const oCity = getCity(origin);
  const dCity = getCity(destination);
  const oCode = oCity.airports[0] || origin.slice(0, 3).toUpperCase();
  const dCode = dCity.airports[0] || destination.slice(0, 3).toUpperCase();
  return synthFlights(oCode, dCode);
}

export function searchTrains(origin: string, destination: string): Train[] {
  const key = `${origin.toLowerCase()}-${destination.toLowerCase()}`;
  if (TRAINS[key]) return TRAINS[key];
  return synthTrains(origin, destination);
}

export function isIndianRoute(origin: string, destination: string): boolean {
  return Boolean(getIrctcStation(origin) && getIrctcStation(destination));
}

export function pickCheapestTrain(trains: Train[]): Train | null {
  if (!trains.length) return null;
  return [...trains].sort((a, b) =>
    Math.min(...a.fares.map((f) => f.price)) - Math.min(...b.fares.map((f) => f.price))
  )[0];
}

export function pickCheapestFlight(flights: Flight[]): Flight | null {
  if (!flights.length) return null;
  return [...flights].sort((a, b) =>
    Math.min(...a.fares.map((f) => f.price)) - Math.min(...b.fares.map((f) => f.price))
  )[0];
}

export function rankHotels(destination: string, budget: Budget, party: Party): Hotel[] {
  const list = HOTELS[destination] || synthHotels(destination);
  return [...list].sort((a, b) => {
    if (party === "family" && a.familyFriendly !== b.familyFriendly) {
      return Number(b.familyFriendly) - Number(a.familyFriendly);
    }
    if (budget === "low") return a.pricePerNight - b.pricePerNight;
    if (budget === "high") return b.pricePerNight - a.pricePerNight;
    return Math.abs(a.pricePerNight - 18000) - Math.abs(b.pricePerNight - 18000);
  });
}

// ──────────────────────────────────────────────────────────
// Mock itinerary fallback
// ──────────────────────────────────────────────────────────

const DAY_LABELS = ["Arrive", "Explore", "Wander", "Day trip", "Slow morning", "Depart"];

export function mockItinerary(destination: string, days: number, destName: string): Itinerary {
  const pool = [...(EXPERIENCES[destination] || [])];
  const out: ItineraryDay[] = [];
  for (let d = 0; d < days; d++) {
    const events = pool.splice(0, Math.min(4, pool.length));
    out.push({
      label: d === 0 ? `${DAY_LABELS[0]} · ${destName}` : DAY_LABELS[d] || `Day ${d + 1}`,
      events,
    });
  }
  return { days: out, summary: "Agent-paced plan — calm arrival, layered afternoons, food anchors." };
}
