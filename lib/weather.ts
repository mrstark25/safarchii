// Server-only. Never imported into a client component.
//
// Live forecasts via OpenWeatherMap (free tier):
//   1. GET /geo/1.0/direct?q=<city>&limit=1   — coordinates
//   2. GET /data/2.5/forecast?lat&lon&units=metric — 5-day / 3-hour forecast
//
// We bucket the 3-hour slots into per-day {minC, maxC, dominant condition,
// max chance of rain}. The free tier only spans 5 days, so for trips that
// start later than that we still surface the closest available block as a
// "seasonal outlook" with insideHorizon=false.

import "server-only";
import type { Weather, WeatherDay } from "./types";
import { getCity } from "./data";

const GEO_ENDPOINT = "https://api.openweathermap.org/geo/1.0/direct";
const FORECAST_ENDPOINT = "https://api.openweathermap.org/data/2.5/forecast";
const FREE_TIER_HORIZON_DAYS = 5;
const ICON_BASE = "https://openweathermap.org/img/wn";

export function hasWeatherKey(): boolean {
  return Boolean(process.env.WEATHER_API_KEY);
}

interface FetchOpts {
  destination: string;
  startDate?: string;
  endDate?: string;
  signal?: AbortSignal;
}

export async function fetchWeather(opts: FetchOpts): Promise<Weather | null> {
  const key = process.env.WEATHER_API_KEY;
  if (!key) return null;

  const coords = await geocode(opts.destination, key, opts.signal);
  if (!coords) return null;

  const params = new URLSearchParams({
    lat: String(coords.lat),
    lon: String(coords.lon),
    appid: key,
    units: "metric",
    cnt: "40", // 5 days × 8 slots/day
  });

  let res: Response;
  try {
    res = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
      signal: opts.signal,
      next: { revalidate: 3600 },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return null;
    return null;
  }
  if (!res.ok) {
    if (process.env.NODE_ENV !== "production") {
      const txt = await res.text().catch(() => "");
      console.warn(`[weather] ${res.status}: ${txt.slice(0, 200)}`);
    }
    return null;
  }

  const json = (await res.json()) as ForecastResponse;
  const days = bucketByDay(json);
  if (!days.length) return null;

  const tripStart = parseIso(opts.startDate);
  const today = startOfUtcDay(new Date());
  const insideHorizon = !tripStart
    || tripStart.getTime() <= today.getTime() + FREE_TIER_HORIZON_DAYS * 86_400_000;

  const filtered = filterToTripWindow(days, opts.startDate, opts.endDate);

  return {
    city: coords.name,
    region: coords.state || "",
    country: coords.country,
    localtime: localTimeFromOffset(json.city?.timezone),
    days: filtered,
    summary: buildSummary(filtered, insideHorizon),
    insideHorizon,
  };
}

// ──────────────────────────────────────────────────────────
// Geocoding
// ──────────────────────────────────────────────────────────

interface GeoHit {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

async function geocode(slug: string, key: string, signal?: AbortSignal): Promise<GeoHit | null> {
  const city = getCity(slug);
  // Bias toward the curated country when we have it (resolves "kochi" India vs Japan, etc.).
  const queryParts = [city.name];
  if (city.country && city.country !== "—") queryParts.push(city.country);
  const params = new URLSearchParams({
    q: queryParts.join(","),
    limit: "1",
    appid: key,
  });
  try {
    const res = await fetch(`${GEO_ENDPOINT}?${params.toString()}`, {
      signal,
      next: { revalidate: 86_400 },
    });
    if (!res.ok) return null;
    const arr = (await res.json()) as GeoHit[];
    const hit = arr?.[0];
    if (!hit) return null;
    return {
      name: hit.name || city.name,
      lat: Number(hit.lat),
      lon: Number(hit.lon),
      country: hit.country || city.country,
      state: hit.state,
    };
  } catch {
    return null;
  }
}

// ──────────────────────────────────────────────────────────
// Forecast bucketing
// ──────────────────────────────────────────────────────────

interface ForecastResponse {
  list?: Array<{
    dt?: number;
    dt_txt?: string;
    main?: { temp_min?: number; temp_max?: number; humidity?: number };
    weather?: Array<{ main?: string; description?: string; icon?: string }>;
    wind?: { speed?: number };
    pop?: number; // probability of precipitation 0–1
    rain?: { "3h"?: number };
  }>;
  city?: {
    name?: string;
    country?: string;
    timezone?: number; // seconds offset from UTC
    sunrise?: number;
    sunset?: number;
  };
}

interface DayBucket {
  date: string;
  min: number;
  max: number;
  humid: number[];
  wind: number[];
  pop: number;
  rainMm: number;
  condCounts: Map<string, number>;
  iconCounts: Map<string, number>;
}

function bucketByDay(json: ForecastResponse): WeatherDay[] {
  const slots = json.list || [];
  const tzOffsetSec = json.city?.timezone ?? 0;
  const buckets = new Map<string, DayBucket>();

  for (const s of slots) {
    if (typeof s.dt !== "number") continue;
    // Use the city's local date so noon-in-Jaipur stays on the right day.
    const localMs = (s.dt + tzOffsetSec) * 1000;
    const localDate = new Date(localMs);
    const date = `${localDate.getUTCFullYear()}-${pad(localDate.getUTCMonth() + 1)}-${pad(localDate.getUTCDate())}`;

    const tMin = num(s.main?.temp_min);
    const tMax = num(s.main?.temp_max);

    let b = buckets.get(date);
    if (!b) {
      b = {
        date,
        min: tMin ?? Infinity,
        max: tMax ?? -Infinity,
        humid: [],
        wind: [],
        pop: 0,
        rainMm: 0,
        condCounts: new Map(),
        iconCounts: new Map(),
      };
      buckets.set(date, b);
    }
    if (Number.isFinite(tMin)) b.min = Math.min(b.min, tMin as number);
    if (Number.isFinite(tMax)) b.max = Math.max(b.max, tMax as number);
    if (typeof s.main?.humidity === "number") b.humid.push(s.main.humidity);
    if (typeof s.wind?.speed === "number") b.wind.push(s.wind.speed * 3.6); // m/s → km/h
    if (typeof s.pop === "number") b.pop = Math.max(b.pop, s.pop);
    if (typeof s.rain?.["3h"] === "number") b.rainMm += s.rain["3h"];

    const w = s.weather?.[0];
    if (w?.main) bump(b.condCounts, String(w.main));
    if (w?.icon) bump(b.iconCounts, String(w.icon));
  }

  return Array.from(buckets.values())
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map<WeatherDay>((b) => {
      const condition = pickMostCommon(b.condCounts) || "—";
      const iconCode = pickMostCommon(b.iconCounts) || "";
      return {
        date: b.date,
        weekday: weekdayShort(b.date),
        minC: round1(Number.isFinite(b.min) ? b.min : 0),
        maxC: round1(Number.isFinite(b.max) ? b.max : 0),
        condition: prettyCondition(condition),
        iconUrl: iconCode ? `${ICON_BASE}/${iconCode.replace("n", "d")}@2x.png` : "",
        chanceOfRain: Math.round(clamp(b.pop * 100, 0, 100)),
        precipMm: round1(b.rainMm),
        humidity: b.humid.length ? Math.round(avg(b.humid)) : 0,
        windKph: b.wind.length ? round1(Math.max(...b.wind)) : 0,
        sunrise: "",
        sunset: "",
      };
    });
}

function filterToTripWindow(days: WeatherDay[], startDate?: string, endDate?: string): WeatherDay[] {
  const startMs = parseIso(startDate)?.getTime();
  const endMs = parseIso(endDate)?.getTime() ?? startMs;
  if (!startMs || !endMs) return days;
  const inWindow = days.filter((d) => {
    const t = parseIso(d.date)?.getTime() ?? 0;
    return t >= startMs && t <= endMs;
  });
  // If trip is outside the 5-day horizon, fall back to all available days.
  return inWindow.length ? inWindow : days;
}

function buildSummary(days: WeatherDay[], insideHorizon: boolean): string {
  if (!days.length) return "";
  const minTemp = Math.min(...days.map((d) => d.minC));
  const maxTemp = Math.max(...days.map((d) => d.maxC));
  const wettest = [...days].sort((a, b) => b.chanceOfRain - a.chanceOfRain)[0];
  const tempBand = `${Math.round(minTemp)}–${Math.round(maxTemp)}°C`;
  const tone = pickTone(maxTemp, minTemp);
  const rainLine =
    wettest && wettest.chanceOfRain >= 50
      ? ` ${wettest.weekday} looks wet (${wettest.chanceOfRain}% rain).`
      : wettest && wettest.chanceOfRain >= 30
        ? ` Showers possible ${wettest.weekday}.`
        : " Mostly dry through the trip.";
  const prefix = insideHorizon ? "Live forecast" : "Seasonal outlook";
  return `${prefix} · ${tempBand} · ${tone}.${rainLine}`;
}

function pickTone(maxC: number, minC: number): string {
  if (maxC >= 38) return "Hot — hydrate, plan indoor mid-day";
  if (maxC >= 30) return "Warm — light cottons";
  if (maxC >= 22) return "Pleasant — layer for evenings";
  if (maxC >= 14) return "Cool — jacket weather";
  if (minC < 0) return "Below freezing — full winter kit";
  return "Cold — proper layers";
}

// ──────────────────────────────────────────────────────────
// helpers
// ──────────────────────────────────────────────────────────

function parseIso(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isFinite(d.getTime()) ? d : null;
}

function startOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function weekdayShort(iso: string): string {
  const d = parseIso(iso);
  if (!d) return "";
  return d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

function round1(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 10) / 10;
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function num(v: unknown): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function avg(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function bump<K>(m: Map<K, number>, key: K): void {
  m.set(key, (m.get(key) ?? 0) + 1);
}

function pickMostCommon<K>(m: Map<K, number>): K | undefined {
  let bestKey: K | undefined;
  let bestN = -1;
  for (const [k, n] of m) {
    if (n > bestN) {
      bestN = n;
      bestKey = k;
    }
  }
  return bestKey;
}

function prettyCondition(raw: string): string {
  // OpenWeatherMap returns "Clouds", "Clear", "Rain", etc.
  const t = raw.toLowerCase();
  if (t === "clear") return "Clear";
  if (t === "clouds") return "Cloudy";
  if (t === "rain") return "Rain";
  if (t === "drizzle") return "Drizzle";
  if (t === "thunderstorm") return "Thunderstorms";
  if (t === "snow") return "Snow";
  if (t === "mist" || t === "fog" || t === "haze") return "Hazy";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function localTimeFromOffset(tzOffsetSec?: number): string {
  if (typeof tzOffsetSec !== "number") return "";
  const localMs = Date.now() + tzOffsetSec * 1000;
  const d = new Date(localMs);
  const hh = pad(d.getUTCHours());
  const mm = pad(d.getUTCMinutes());
  const yyyy = d.getUTCFullYear();
  const month = pad(d.getUTCMonth() + 1);
  const day = pad(d.getUTCDate());
  return `${yyyy}-${month}-${day} ${hh}:${mm}`;
}
