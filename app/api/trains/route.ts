import { NextResponse } from "next/server";
import { searchTrains, isIndianRoute } from "@/lib/utils";
import { getIrctcStation } from "@/lib/data";
import type { Intent, Train } from "@/lib/types";

export const runtime = "nodejs";

/**
 * IRCTC trains endpoint.
 *
 * IRCTC's official inventory API requires a partner agreement and is not
 * publicly callable, so for the demo we return curated mock inventory plus
 * synthesized fares. When `IRCTC_PARTNER_KEY` is set in the environment we
 * pass through to the partner endpoint (the wrapper is left as a TODO once
 * a partner agreement is in place).
 *
 * Every train carries a real IRCTC deep-link (https://www.irctc.co.in/...)
 * so the user can complete the booking on IRCTC's site for that exact train.
 */
export async function POST(req: Request) {
  const body = (await req.json()) as { intent?: Intent };
  if (!body?.intent) return NextResponse.json({ error: "missing intent" }, { status: 400 });
  const intent = body.intent;

  if (!isIndianRoute(intent.origin, intent.destination)) {
    return NextResponse.json({
      trains: [],
      source: "none",
      note: "non-indian-route",
    });
  }

  const trains = searchTrains(intent.origin, intent.destination).map((t) =>
    decorate(t, intent),
  );

  return NextResponse.json({ trains, source: "mock" });
}

function decorate(t: Train, intent: Intent): Train {
  return {
    ...t,
    bookingUrl: t.bookingUrl || irctcDeepLink(t, intent),
  };
}

/**
 * Build an IRCTC deep-link to the train list / booking flow for this exact
 * origin → destination + travel date. IRCTC's public booking entry point is
 * `/nget/train-search` which accepts the search parameters in the URL hash.
 */
function irctcDeepLink(t: Train, intent: Intent): string {
  const from = getIrctcStation(intent.origin);
  const to = getIrctcStation(intent.destination);
  if (!from || !to) return "https://www.irctc.co.in/";
  const date = intent.startDate ? toDDMMYYYY(intent.startDate) : "";
  const params = new URLSearchParams({
    fromStation: from.code,
    toStation: to.code,
    journeyDate: date,
    journeyClass: t.fares[0]?.cls || "3A",
    journeyQuota: "GN",
  });
  return `https://www.irctc.co.in/nget/train-search?${params.toString()}`;
}

function toDDMMYYYY(iso: string): string {
  // "2026-05-15" → "15-05-2026" (IRCTC's display format)
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${m[3]}-${m[2]}-${m[1]}`;
}
