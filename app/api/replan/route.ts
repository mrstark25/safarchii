import { NextResponse } from "next/server";
import { aiReplan, hasGroqKey } from "@/lib/groq";
import type { Disruption, Itinerary } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    disruption?: Disruption;
    itinerary?: Itinerary;
    activeDay?: number;
  };
  if (!body?.disruption || !body?.itinerary) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  if (!hasGroqKey()) {
    return NextResponse.json({ outcome: body.disruption.resolution.outcome, source: "mock" });
  }

  try {
    const outcome = await aiReplan(body.disruption, body.itinerary, body.activeDay || 1);
    return NextResponse.json({ outcome, source: "ai" });
  } catch {
    return NextResponse.json({ outcome: body.disruption.resolution.outcome, source: "mock" });
  }
}
