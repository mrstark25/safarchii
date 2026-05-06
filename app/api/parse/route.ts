import { NextResponse } from "next/server";
import { aiParseIntent, hasGroqKey } from "@/lib/groq";
import { mockParseIntent, normalizeIntent } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { query } = (await req.json()) as { query?: string };
  if (!query || typeof query !== "string") {
    return NextResponse.json({ error: "missing query" }, { status: 400 });
  }

  if (!hasGroqKey()) {
    return NextResponse.json({ intent: mockParseIntent(query), source: "mock" });
  }

  try {
    const ai = await aiParseIntent(query);
    return NextResponse.json({ intent: normalizeIntent(query, ai), source: "ai" });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return NextResponse.json({ intent: mockParseIntent(query), source: "mock", error: msg });
  }
}
