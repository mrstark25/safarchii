// Skyscanner flight data via RapidAPI.
//
// Uses the "sky-scrapper" RapidAPI wrapper by default. Env vars:
//   RAPIDAPI_KEY                  — your RapidAPI key (required for live data)
//   RAPIDAPI_SKYSCANNER_HOST      — default "sky-scrapper.p.rapidapi.com"
//
// If no key is set, the app still works — AgentStage falls back to the mock
// flight data we already curate in lib/data.ts. When a key IS set, this module
// returns real Skyscanner inventory with a direct bookingUrl per offer.

import "server-only";
import type { Flight } from "./types";

const DEFAULT_HOST = "sky-scrapper.p.rapidapi.com";

function getConfig() {
  const key = process.env.RAPIDAPI_KEY || "";
  const host = process.env.RAPIDAPI_SKYSCANNER_HOST || DEFAULT_HOST;
  return { key, host };
}

export function hasSkyscannerKey(): boolean {
  return Boolean(process.env.RAPIDAPI_KEY);
}

// ──────────────────────────────────────────────────────────
// Airport resolver — maps a city name to (skyId, entityId)
// ──────────────────────────────────────────────────────────

interface AirportMatch {
  skyId: string;
  entityId: string;
  label: string;
}

async function resolveAirport(query: string): Promise<AirportMatch | null> {
  const { key, host } = getConfig();
  if (!key) return null;
  const url = `https://${host}/api/v1/flights/searchAirport?query=${encodeURIComponent(query)}&locale=en-US`;
  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
      // Light cache — airport data is very stable
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: Array<{
        skyId?: string;
        entityId?: string;
        presentation?: { title?: string; suggestionTitle?: string };
      }>;
    };
    const first = json?.data?.[0];
    if (!first?.skyId || !first?.entityId) return null;
    return {
      skyId: first.skyId,
      entityId: first.entityId,
      label: first.presentation?.title || first.presentation?.suggestionTitle || query,
    };
  } catch {
    return null;
  }
}

// ──────────────────────────────────────────────────────────
// Flight search
// ──────────────────────────────────────────────────────────

export interface FlightSearchRequest {
  origin: string;      // city name or IATA
  destination: string; // city name or IATA
  departDate: string;  // YYYY-MM-DD
  returnDate?: string;
  adults?: number;
  cabinClass?: "economy" | "premium_economy" | "business" | "first";
}

export async function searchSkyscannerFlights(req: FlightSearchRequest): Promise<Flight[]> {
  const { key, host } = getConfig();
  if (!key) return [];

  const [origin, destination] = await Promise.all([
    resolveAirport(req.origin),
    resolveAirport(req.destination),
  ]);
  if (!origin || !destination) return [];

  const url =
    `https://${host}/api/v2/flights/searchFlights` +
    `?originSkyId=${encodeURIComponent(origin.skyId)}` +
    `&destinationSkyId=${encodeURIComponent(destination.skyId)}` +
    `&originEntityId=${encodeURIComponent(origin.entityId)}` +
    `&destinationEntityId=${encodeURIComponent(destination.entityId)}` +
    `&date=${encodeURIComponent(req.departDate)}` +
    (req.returnDate ? `&returnDate=${encodeURIComponent(req.returnDate)}` : "") +
    `&adults=${req.adults ?? 1}` +
    `&cabinClass=${req.cabinClass ?? "economy"}` +
    `&sortBy=best&currency=USD&market=en-US&countryCode=US`;

  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
      // Cache briefly so repeat searches are snappy
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as SkyscannerResponse;
    return normalizeSkyscanner(json);
  } catch {
    return [];
  }
}

// ──────────────────────────────────────────────────────────
// Response shape normalization
// Best-effort against the sky-scrapper RapidAPI response shape
// ──────────────────────────────────────────────────────────

interface SkyscannerResponse {
  data?: {
    itineraries?: Array<{
      id?: string;
      price?: { raw?: number; formatted?: string };
      legs?: Array<{
        id?: string;
        origin?: { id?: string; displayCode?: string; name?: string };
        destination?: { id?: string; displayCode?: string; name?: string };
        durationInMinutes?: number;
        departure?: string;
        arrival?: string;
        stopCount?: number;
        carriers?: {
          marketing?: Array<{ name?: string; alternateId?: string }>;
        };
        segments?: Array<{
          flightNumber?: string;
          marketingCarrier?: { name?: string; alternateId?: string };
        }>;
      }>;
      // sky-scrapper typically exposes a "deeplink" or "legs[0].url" per offer
      deeplink?: string;
      bookingAgents?: Array<{ url?: string; name?: string }>;
    }>;
  };
}

function minutesToDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function timeOnly(iso: string | undefined): string {
  if (!iso) return "—";
  const m = iso.match(/T(\d{2}:\d{2})/);
  return m?.[1] || iso.slice(11, 16) || "—";
}

function isoToYYMMDD(iso: string | undefined): string {
  // "2026-05-10T08:40:00" → "260510"
  if (!iso) return "";
  const m = iso.match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1].slice(2)}${m[2]}${m[3]}` : "";
}

function normalizeSkyscanner(json: SkyscannerResponse): Flight[] {
  const items = json?.data?.itineraries || [];
  const out: Flight[] = [];
  for (const it of items) {
    const leg = it.legs?.[0];
    if (!leg) continue;
    const carriersArr = leg.carriers?.marketing || [];
    const carrier = carriersArr[0];
    const firstSeg = leg.segments?.[0];
    const priceRaw = it.price?.raw;
    if (typeof priceRaw !== "number") continue;
    const departYYMMDD = isoToYYMMDD(leg.departure);
    const originCode = (leg.origin?.displayCode || "").toLowerCase();
    const destCode = (leg.destination?.displayCode || "").toLowerCase();
    const bookingUrl =
      it.deeplink ||
      it.bookingAgents?.[0]?.url ||
      // Skyscanner web search fallback — their real URL scheme
      (originCode && destCode && departYYMMDD
        ? `https://www.skyscanner.net/transport/flights/${originCode}/${destCode}/${departYYMMDD}/?adults=1&rtn=0&cabinclass=economy`
        : `https://www.skyscanner.net/`);
    out.push({
      id: String(it.id || `${firstSeg?.flightNumber || ""}-${leg.departure}`),
      carrier: carrier?.name || firstSeg?.marketingCarrier?.name || "Carrier",
      carrierCode: carrier?.alternateId || firstSeg?.marketingCarrier?.alternateId || "--",
      number: String(firstSeg?.flightNumber || ""),
      depart: timeOnly(leg.departure),
      arrive: timeOnly(leg.arrival),
      duration: minutesToDuration(leg.durationInMinutes || 0),
      from: leg.origin?.displayCode || leg.origin?.id || "",
      to: leg.destination?.displayCode || leg.destination?.id || "",
      stops: leg.stopCount ?? 0,
      fares: [
        {
          cabin: "economy",
          label: "Economy",
          price: Math.round(priceRaw),
          currency: "INR",
          seatsLeft: 9,
        },
      ],
      bookingUrl,
      provider: "skyscanner",
    });
  }
  return out.slice(0, 6);
}
