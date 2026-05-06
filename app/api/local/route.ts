import { NextResponse } from "next/server";
import { aiLocalPicks, hasGroqKey } from "@/lib/groq";
import { STATIC_LOCAL_PICKS } from "@/lib/data";
import type { CitySlug } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { destination, party } = (await req.json()) as { destination?: CitySlug; party?: string };
  if (!destination) return NextResponse.json({ error: "missing destination" }, { status: 400 });

  if (!hasGroqKey()) {
    return NextResponse.json({ picks: STATIC_LOCAL_PICKS[destination] || [], source: "mock" });
  }

  try {
    const picks = await aiLocalPicks(destination, party || "family");
    return NextResponse.json({
      picks: picks.length ? picks : STATIC_LOCAL_PICKS[destination] || [],
      source: picks.length ? "ai" : "mock",
    });
  } catch {
    return NextResponse.json({ picks: STATIC_LOCAL_PICKS[destination] || [], source: "mock" });
  }
}
