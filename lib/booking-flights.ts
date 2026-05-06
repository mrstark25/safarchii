// Booking.com flight data via RapidAPI booking-com15 wrapper.
//
// Why this exists: the sky-scrapper wrapper hits Skyscanner's captcha on flight
// search (airport lookup works, full search doesn't). booking-com15 has a
// working flights endpoint that returns real offers without the bot-wall.
// Uses the same RAPIDAPI_KEY the user already set up for hotels.

import "server-only";
import type { Flight } from "./types";

const DEFAULT_HOST = "booking-com15.p.rapidapi.com";

function getConfig() {
  const key = process.env.RAPIDAPI_KEY || "";
  const host = process.env.RAPIDAPI_BOOKING_HOST || DEFAULT_HOST;
  return { key, host };
}

export function hasBookingFlightKey(): boolean {
  return Boolean(process.env.RAPIDAPI_KEY);
}

// ──────────────────────────────────────────────────────────
// Location resolver — city → { id, code, type }
// Booking.com flight search uses IDs like "LHR.AIRPORT" or "LOND.CITY".
// ──────────────────────────────────────────────────────────

interface FlightLocation {
  id: string;       // e.g. "LHR.AIRPORT"
  code: string;     // e.g. "LHR"
  name: string;
  type: string;     // "AIRPORT" | "CITY"
}

async function resolveFlightLocation(query: string): Promise<FlightLocation | null> {
  const { key, host } = getConfig();
  if (!key) return null;
  const url = `https://${host}/api/v1/flights/searchDestination?query=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: Array<{
        id?: string;
        code?: string;
        name?: string;
        type?: string;
      }>;
    };
    const arr = json?.data || [];
    // Prefer an AIRPORT match over a CITY aggregate for more specific routing
    const airport = arr.find((x) => x.type === "AIRPORT" && x.code && x.id);
    const best = airport || arr.find((x) => x.id && x.code) || arr[0];
    if (!best?.id || !best?.code) return null;
    return {
      id: String(best.id),
      code: String(best.code),
      name: String(best.name || query),
      type: String(best.type || "AIRPORT"),
    };
  } catch {
    return null;
  }
}

// ──────────────────────────────────────────────────────────
// Flight search
// ──────────────────────────────────────────────────────────

export interface FlightSearchRequest {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  adults?: number;
  cabinClass?: "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST";
  currency?: string;
}

export async function searchBookingFlights(req: FlightSearchRequest): Promise<Flight[]> {
  const { key, host } = getConfig();
  if (!key) return [];

  const [from, to] = await Promise.all([
    resolveFlightLocation(req.origin),
    resolveFlightLocation(req.destination),
  ]);
  if (!from || !to) return [];

  const params = new URLSearchParams({
    fromId: from.id,
    toId: to.id,
    departDate: req.departDate,
    adults: String(req.adults ?? 1),
    sort: "BEST",
    cabinClass: req.cabinClass ?? "ECONOMY",
    currency_code: req.currency ?? "INR",
  });
  if (req.returnDate) params.set("returnDate", req.returnDate);

  const url = `https://${host}/api/v1/flights/searchFlights?${params.toString()}`;
  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as BookingFlightsResponse;
    return normalize(json, req, from, to);
  } catch {
    return [];
  }
}

// ──────────────────────────────────────────────────────────
// Response normalization
// ──────────────────────────────────────────────────────────

interface BookingFlightsResponse {
  data?: {
    flightOffers?: BookingOffer[];
    searchId?: string;
  };
}

interface BookingOffer {
  token?: string;
  tripType?: string;
  segments?: Array<{
    departureAirport?: { code?: string; name?: string };
    arrivalAirport?: { code?: string; name?: string };
    departureTime?: string;
    arrivalTime?: string;
    totalTime?: number; // seconds
    legs?: Array<{
      departureTime?: string;
      arrivalTime?: string;
      departureAirport?: { code?: string };
      arrivalAirport?: { code?: string };
      cabinClass?: string;
      flightInfo?: { flightNumber?: number | string; planeType?: string };
      carriersData?: Array<{ name?: string; code?: string; logo?: string }>;
      totalTime?: number;
      flightStops?: unknown[];
    }>;
  }>;
  priceBreakdown?: {
    total?: { currencyCode?: string; units?: number; nanos?: number };
  };
}

function bookingFlightUrl(
  from: FlightLocation,
  to: FlightLocation,
  date: string,
  adults: number,
  returnDate?: string,
  cabin = "ECONOMY",
): string {
  const base = `https://flights.booking.com/flights/${from.id}-${to.id}/`;
  const qs = new URLSearchParams({
    type: returnDate ? "ROUNDTRIP" : "ONEWAY",
    adults: String(adults),
    cabinClass: cabin,
    from: from.id,
    to: to.id,
    depart: date,
    sort: "BEST",
  });
  if (returnDate) qs.set("return", returnDate);
  return `${base}?${qs.toString()}`;
}

function normalize(
  json: BookingFlightsResponse,
  req: FlightSearchRequest,
  from: FlightLocation,
  to: FlightLocation,
): Flight[] {
  const offers = json?.data?.flightOffers || [];
  const searchUrl = bookingFlightUrl(
    from,
    to,
    req.departDate,
    req.adults ?? 1,
    req.returnDate,
    req.cabinClass ?? "ECONOMY",
  );
  const out: Flight[] = [];

  for (const offer of offers) {
    const firstSeg = offer.segments?.[0];
    if (!firstSeg) continue;
    const legs = firstSeg.legs || [];
    const firstLeg = legs[0];
    if (!firstLeg) continue;

    const carrier = firstLeg.carriersData?.[0];
    const fn = firstLeg.flightInfo?.flightNumber;

    const priceUnits = offer.priceBreakdown?.total?.units;
    const priceNanos = offer.priceBreakdown?.total?.nanos;
    if (typeof priceUnits !== "number") continue;
    const price = Math.round(priceUnits + (priceNanos ? priceNanos / 1e9 : 0));
    const currency = offer.priceBreakdown?.total?.currencyCode || "INR";

    const stopsCount = Math.max(0, legs.length - 1);
    const stopAirports = legs.slice(0, -1).map((l) => l.arrivalAirport?.code || "?");

    out.push({
      id: offer.token?.slice(0, 16) || `${firstSeg.departureTime}-${fn}`,
      carrier: carrier?.name || "Carrier",
      carrierCode: carrier?.code || "--",
      number: String(fn ?? ""),
      depart: timeOnly(firstSeg.departureTime),
      arrive: timeOnly(firstSeg.arrivalTime),
      duration: secondsToDuration(firstSeg.totalTime || 0),
      from: firstSeg.departureAirport?.code || from.code,
      to: firstSeg.arrivalAirport?.code || to.code,
      stops: stopsCount,
      stopAirports: stopsCount > 0 ? stopAirports : undefined,
      fares: [
        {
          cabin: "economy",
          label: cabinLabel(firstLeg.cabinClass),
          price,
          currency,
          seatsLeft: 9,
        },
      ],
      bookingUrl: searchUrl, // Specific offer tokens aren't reliably deep-linkable; search URL lands correctly
      provider: "booking",
    });
  }
  return out.slice(0, 6);
}

function timeOnly(iso: string | undefined): string {
  if (!iso) return "—";
  const m = iso.match(/T(\d{2}:\d{2})/);
  return m?.[1] || iso.slice(11, 16) || "—";
}

function secondsToDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function cabinLabel(c?: string): string {
  switch ((c || "").toUpperCase()) {
    case "ECONOMY": return "Economy";
    case "PREMIUM_ECONOMY": return "Premium";
    case "BUSINESS": return "Business";
    case "FIRST": return "First";
    default: return "Economy";
  }
}
