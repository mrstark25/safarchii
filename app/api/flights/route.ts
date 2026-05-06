import { NextResponse } from "next/server";
import { hasSkyscannerKey, searchSkyscannerFlights } from "@/lib/skyscanner";
import { hasBookingFlightKey, searchBookingFlights } from "@/lib/booking-flights";
import { searchFlights as mockSearchFlights } from "@/lib/utils";
import type { Intent } from "@/lib/types";

export const runtime = "nodejs";

// Flight provider fallback order:
// 1) Booking.com flights (via booking-com15 RapidAPI wrapper) — returns real offers reliably
// 2) Skyscanner (via sky-scrapper wrapper) — returns real offers but hits captcha often
// 3) Mock inventory — curated sample, used only when both live providers fail

export async function POST(req: Request) {
  const body = (await req.json()) as { intent?: Intent };
  if (!body?.intent) return NextResponse.json({ error: "missing intent" }, { status: 400 });
  const intent = body.intent;

  if (!intent.startDate) {
    // No date in the brief — can't hit a dated API; return mock
    return NextResponse.json({
      flights: mockSearchFlights(intent.origin, intent.destination),
      source: "mock",
      note: "no-date",
    });
  }

  // 1) Try Booking.com flights first
  if (hasBookingFlightKey()) {
    try {
      const flights = await searchBookingFlights({
        origin: intent.origin,
        destination: intent.destination,
        departDate: intent.startDate,
        returnDate: intent.endDate,
        adults: intent.groupSize ?? 1,
        cabinClass: "ECONOMY",
        currency: "INR",
      });
      if (flights.length > 0) {
        return NextResponse.json({ flights, source: "booking" });
      }
      console.warn("[api/flights] booking-com15 returned 0 offers — trying Skyscanner");
    } catch (err) {
      console.warn("[api/flights] booking-com15 error:", err instanceof Error ? err.message : err);
    }
  }

  // 2) Try Skyscanner as fallback
  if (hasSkyscannerKey()) {
    try {
      const flights = await searchSkyscannerFlights({
        origin: intent.origin,
        destination: intent.destination,
        departDate: intent.startDate,
        returnDate: intent.endDate,
        adults: intent.groupSize ?? 1,
        cabinClass: "economy",
      });
      if (flights.length > 0) {
        return NextResponse.json({ flights, source: "skyscanner" });
      }
      console.warn(
        "[api/flights] Skyscanner wrapper returned 0 offers — likely captcha. Falling back to mock."
      );
    } catch (err) {
      console.warn("[api/flights] Skyscanner error:", err instanceof Error ? err.message : err);
    }
  }

  // 3) Mock fallback
  return NextResponse.json({
    flights: mockSearchFlights(intent.origin, intent.destination),
    source: "mock",
  });
}
