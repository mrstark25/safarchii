import { NextResponse } from "next/server";
import { aiPlanItinerary, hasGroqKey } from "@/lib/groq";
import { mockItinerary } from "@/lib/utils";
import { getCity } from "@/lib/data";
import type { Intent } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json()) as { intent?: Intent; arrival?: string };
  if (!body?.intent) return NextResponse.json({ error: "missing intent" }, { status: 400 });

  const intent = body.intent;
  const destName = getCity(intent.destination).name;

  if (!hasGroqKey()) {
    return NextResponse.json({
      itinerary: mockItinerary(intent.destination, intent.days, destName),
      source: "mock",
    });
  }

  try {
    const itinerary = await aiPlanItinerary(intent, body.arrival || "flexible");
    // Pad or trim to match requested days
    const days = itinerary.days.slice(0, intent.days);
    while (days.length < intent.days) {
      days.push({ label: `Day ${days.length + 1}`, events: [] });
    }
    return NextResponse.json({ itinerary: { ...itinerary, days }, source: "ai" });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return NextResponse.json({
      itinerary: mockItinerary(intent.destination, intent.days, destName),
      source: "mock",
      error: msg,
    });
  }
}
