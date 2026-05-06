import { NextResponse } from "next/server";
import { fetchWeather, hasWeatherKey } from "@/lib/weather";
import type { Intent } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json()) as { intent?: Intent };
  if (!body?.intent) {
    return NextResponse.json({ error: "missing intent" }, { status: 400 });
  }

  if (!hasWeatherKey()) {
    return NextResponse.json({ weather: null, source: "no-key" });
  }

  const weather = await fetchWeather({
    destination: body.intent.destination,
    startDate: body.intent.startDate,
    endDate: body.intent.endDate,
  });

  if (!weather) {
    return NextResponse.json({ weather: null, source: "miss" });
  }

  return NextResponse.json({ weather, source: "openweathermap" });
}
