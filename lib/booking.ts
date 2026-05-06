// Booking.com hotel data via RapidAPI.
//
// Uses the "booking-com15" RapidAPI wrapper by default. Env vars:
//   RAPIDAPI_KEY               — your RapidAPI key (required for live data)
//   RAPIDAPI_BOOKING_HOST      — default "booking-com15.p.rapidapi.com"
//
// If no key is set, the app falls back to the mock hotels curated in lib/data.ts.
// When a key IS set, this returns real Booking.com inventory with a per-hotel
// deep-link (booking.com property URL).

import "server-only";
import type { Hotel } from "./types";

const DEFAULT_HOST = "booking-com15.p.rapidapi.com";

function getConfig() {
  const key = process.env.RAPIDAPI_KEY || "";
  const host = process.env.RAPIDAPI_BOOKING_HOST || DEFAULT_HOST;
  return { key, host };
}

export function hasBookingKey(): boolean {
  return Boolean(process.env.RAPIDAPI_KEY);
}

// ──────────────────────────────────────────────────────────
// Location resolver — maps a city query to a dest_id + search_type
// ──────────────────────────────────────────────────────────

interface LocationMatch {
  dest_id: string;
  search_type: string; // "CITY", "DISTRICT", "REGION"
  name: string;
}

async function resolveLocation(query: string): Promise<LocationMatch | null> {
  const { key, host } = getConfig();
  if (!key) return null;
  const url = `https://${host}/api/v1/hotels/searchDestination?query=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: Array<{ dest_id?: string; search_type?: string; name?: string; label?: string }>;
    };
    // Prefer CITY match over regions/districts
    const candidates = json?.data || [];
    const best =
      candidates.find((c) => c.search_type?.toUpperCase() === "CITY") ||
      candidates[0];
    if (!best?.dest_id || !best?.search_type) return null;
    return {
      dest_id: String(best.dest_id),
      search_type: String(best.search_type),
      name: String(best.name || best.label || query),
    };
  } catch {
    return null;
  }
}

// ──────────────────────────────────────────────────────────
// Hotel search
// ──────────────────────────────────────────────────────────

export interface HotelSearchRequest {
  destination: string;
  checkIn: string;
  checkOut: string;
  adults?: number;
  rooms?: number;
  currency?: string;
}

export async function searchBookingHotels(req: HotelSearchRequest): Promise<Hotel[]> {
  const { key, host } = getConfig();
  if (!key) return [];

  const loc = await resolveLocation(req.destination);
  if (!loc) return [];

  const url =
    `https://${host}/api/v1/hotels/searchHotels` +
    `?dest_id=${encodeURIComponent(loc.dest_id)}` +
    `&search_type=${encodeURIComponent(loc.search_type)}` +
    `&arrival_date=${encodeURIComponent(req.checkIn)}` +
    `&departure_date=${encodeURIComponent(req.checkOut)}` +
    `&adults=${req.adults ?? 2}` +
    `&room_qty=${req.rooms ?? 1}` +
    `&currency_code=${encodeURIComponent(req.currency ?? "INR")}` +
    `&units=metric&temperature_unit=c&languagecode=en-us`;

  try {
    const res = await fetch(url, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as BookingResponse;
    return normalizeBooking(json, req);
  } catch {
    return [];
  }
}

// ──────────────────────────────────────────────────────────
// Response normalization — tolerant of the variant shapes returned
// ──────────────────────────────────────────────────────────

interface BookingHotelRaw {
  hotel_id?: number | string;
  id?: number | string;
  property?: {
    id?: number | string;
    name?: string;
    wishlistName?: string;
    photoUrls?: string[];
    countryCode?: string;
    reviewScore?: number;
    reviewCount?: number;
    priceBreakdown?: {
      grossPrice?: { value?: number; currency?: string };
    };
    latitude?: number;
    longitude?: number;
  };
  // Flat alternative shape
  name?: string;
  main_photo_url?: string;
  review_score?: number;
  review_nr?: number;
  price_breakdown?: {
    gross_price?: number;
    currency?: string;
    all_inclusive_price?: number;
  };
  district?: string;
  url?: string;
}

interface BookingResponse {
  data?: {
    hotels?: BookingHotelRaw[];
  };
}

function normalizeBooking(json: BookingResponse, req: HotelSearchRequest): Hotel[] {
  const items = json?.data?.hotels || [];
  const out: Hotel[] = [];

  for (const raw of items) {
    const prop = raw.property || {};
    const name = prop.name || prop.wishlistName || raw.name || "Hotel";
    const id = String(prop.id ?? raw.hotel_id ?? raw.id ?? name);

    const rating = Number(prop.reviewScore ?? raw.review_score ?? 0);
    const reviews = Number(prop.reviewCount ?? raw.review_nr ?? 0);

    const totalStay =
      Number(prop.priceBreakdown?.grossPrice?.value) ||
      Number(raw.price_breakdown?.all_inclusive_price) ||
      Number(raw.price_breakdown?.gross_price) ||
      0;
    // Normalise to per-night using the request window
    const nights = Math.max(1, daysBetween(req.checkIn, req.checkOut));
    const pricePerNight = totalStay > 0 ? Math.round(totalStay / nights) : 0;

    const currency =
      prop.priceBreakdown?.grossPrice?.currency ||
      raw.price_breakdown?.currency ||
      req.currency ||
      "INR";

    const photo = prop.photoUrls?.[0] || raw.main_photo_url || "";
    const bookingUrl =
      raw.url ||
      `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(req.destination)}&checkin=${req.checkIn}&checkout=${req.checkOut}&group_adults=${req.adults ?? 2}&no_rooms=${req.rooms ?? 1}`;

    out.push({
      id,
      name,
      area: raw.district || prop.countryCode || "—",
      rating: rating || 0,
      reviews: reviews || 0,
      pricePerNight,
      currency,
      familyFriendly: (req.adults ?? 2) >= 3,
      tags: [],
      walkTo: [],
      image: photo ? `url("${photo}") center/cover` : "linear-gradient(135deg,#e5e7eb,#475569)",
      photoUrl: photo || undefined,
      bookingUrl,
      provider: "booking",
    });
  }
  return out.slice(0, 9);
}

function daysBetween(a: string, b: string): number {
  const d1 = new Date(a).getTime();
  const d2 = new Date(b).getTime();
  if (!Number.isFinite(d1) || !Number.isFinite(d2)) return 1;
  return Math.max(1, Math.round((d2 - d1) / 86_400_000));
}
