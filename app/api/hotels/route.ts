import { NextResponse } from "next/server";
import { hasBookingKey, searchBookingHotels } from "@/lib/booking";
import { rankHotels } from "@/lib/utils";
import { getCity } from "@/lib/data";
import type { Intent } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json()) as { intent?: Intent };
  if (!body?.intent) return NextResponse.json({ error: "missing intent" }, { status: 400 });
  const intent = body.intent;

  const destName = getCity(intent.destination).name;

  if (hasBookingKey() && intent.startDate && intent.endDate) {
    try {
      const adults =
        intent.groupSize ??
        (intent.party === "family" ? 4 : intent.party === "couple" ? 2 : intent.party === "solo" ? 1 : 2);
      const rooms = intent.party === "family" ? 2 : Math.ceil((intent.groupSize ?? 2) / 2);
      const hotels = await searchBookingHotels({
        destination: destName,
        checkIn: intent.startDate,
        checkOut: intent.endDate,
        adults,
        rooms,
        currency: "INR",
      });
      if (hotels.length > 0) {
        return NextResponse.json({ hotels, source: "booking" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "unknown";
      return NextResponse.json({
        hotels: rankHotels(intent.destination, intent.budget, intent.party),
        source: "mock",
        error: msg,
      });
    }
  }

  return NextResponse.json({
    hotels: rankHotels(intent.destination, intent.budget, intent.party),
    source: "mock",
  });
}
