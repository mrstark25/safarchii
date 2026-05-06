// Server-only. Never imported into a client component.

import "server-only";
import type { Intent, Itinerary, LocalPick, Disruption, ItineraryDay } from "./types";

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

function getConfig() {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  if (!apiKey) throw new Error("GROQ_API_KEY not set");
  return { apiKey, model };
}

export function hasGroqKey(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

interface ChatOpts {
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  json?: boolean;
  temperature?: number;
  stream?: boolean;
  signal?: AbortSignal;
  maxTokens?: number;
}

async function chat({ messages, json, temperature = 0.7, stream = false, signal, maxTokens }: ChatOpts): Promise<Response> {
  const { apiKey, model } = getConfig();
  const body: Record<string, unknown> = { model, messages, temperature, stream };
  if (json) body.response_format = { type: "json_object" };
  if (maxTokens) body.max_tokens = maxTokens;

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Groq ${res.status}: ${txt.slice(0, 200)}`);
  }
  return res;
}

// ---------- Intent parser ----------

const INTENT_SYS = `You parse worldwide travel queries into structured JSON.

DESTINATION + ORIGIN:
- Extract the actual city the user mentioned. Any real city globally is valid
  (paris, tokyo, bali, new york, london, bangkok, lisbon, istanbul, dubai, lagos, buenos aires, anywhere).
- Return as a lowercased slug. Preserve spaces for multi-word cities.
  Examples: "New York" -> "new york", "Bengaluru" -> "bangalore", "São Paulo" -> "sao paulo".
- NEVER substitute a different city if the user's pick isn't a famous tourist spot.
  Return exactly what they asked for — we'll source live from Skyscanner + Booking.com regardless.
- Default origin ONLY IF the user truly doesn't mention one: origin="london".
  If they say "from Pune" or "from Lagos", use that.

party: solo | couple | family | friends
budget: low | mid | high
transport: flight | train | road

TRANSPORT RULES (strict):
- DEFAULT transport = "flight".
- If the user says "cheap", "cheapest", "budget", "saver", "low cost", "low budget" or
  similar without explicitly demanding flight → set transport="train" AND budget="low".
  This routes the booking to IRCTC for Indian-rail-friendly origin/destination pairs.
- If the user explicitly says "flight" / "fly" / "by air" → transport="flight" wins
  even if "cheap" is also present.
- If the user explicitly says "train" / "rail" / "irctc" / "rajdhani" / "shatabdi" /
  "vande bharat" / "tejas" → transport="train".
- If they say "road trip" / "drive" → transport="road".

Defaults if not stated: days=3, party=couple, budget=mid, transport=flight.

DATES: If the user gives explicit travel dates (e.g. "May 10 to May 14", "starting 29 April 2026"),
extract them as ISO "YYYY-MM-DD" strings in startDate / endDate. When both are present, compute days
as the inclusive span (29 Apr to 4 May = 6 days).

GROUP SIZE: "4 friends" -> groupSize=4, party=friends. "family of 5" -> groupSize=5, party=family.
Omit groupSize if not stated.

Return ONLY valid JSON matching this shape (fields may be omitted when unknown):
{
  "destination": "paris",
  "origin": "london",
  "days": 3,
  "party": "couple",
  "budget": "low",
  "transport": "flight",
  "startDate": "2026-05-10",
  "endDate": "2026-05-12",
  "groupSize": 2,
  "specialRequests": ["rooftop breakfast"],
  "confidence": 0.92
}`;

export async function aiParseIntent(query: string): Promise<Partial<Intent>> {
  const res = await chat({
    messages: [
      { role: "system", content: INTENT_SYS },
      { role: "user", content: query },
    ],
    json: true,
    temperature: 0.2,
  });
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "{}";
  return JSON.parse(raw) as Partial<Intent>;
}

// ---------- Itinerary ----------

const ITIN_SYS = `You are a seasoned worldwide travel planner.

Given destination, days, party, budget, origin, arrival context, group size, and date range,
write a day-by-day plan that actually fits those constraints.

Respect:
- Local climate (avoid midday sun in tropics; outdoor mornings in hot cities, late afternoons elsewhere)
- Opening hours and local rhythms (siesta in Iberia, sakura crowds in Tokyo, Shabbat in Tel Aviv, etc.)
- Meal rhythm appropriate to the destination (late dinner in Spain, early in the US)
- Jet-lag recovery on Day 1 for long-haul arrivals — keep it easy
- Family/elder/kid considerations if party=family; buffer for bigger groups (groupSize > 3 means slower transitions)
- Use the actual date range when given — label days with the real date ("Fri 10 May · Arrive")
- Name actual restaurants, cafés, museums, viewpoints, neighbourhoods

Costs MUST be in INR (Indian Rupees) per GROUP. Realistic Indian-traveller pricing — for an Indian audience.
4-6 events per day. 1 event per slot (breakfast / morning / afternoon / evening / night).

Return ONLY JSON:
{
  "days": [
    {
      "label": "Fri 10 May · Arrive · Marais",
      "events": [
        {
          "time": "11:00",
          "title": "CDG → Gare du Nord via RER B",
          "duration": "1h",
          "category": "transit",
          "note": "Tickets at the TGV counter. Skip the taxi queue.",
          "cost": 26,
          "currency": "INR"
        }
      ]
    }
  ],
  "summary": "One-line trip framing."
}`;

export async function aiPlanItinerary(intent: Intent, arrival: string): Promise<Itinerary> {
  const dateLine =
    intent.startDate && intent.endDate
      ? `Travel dates: ${intent.startDate} → ${intent.endDate} (inclusive, ${intent.days} days)`
      : `Trip length: ${intent.days} days`;
  const userMsg = `
Destination: ${intent.destination}
${dateLine}
Party: ${intent.party}${intent.groupSize ? ` (group size: ${intent.groupSize})` : ""}
Budget: ${intent.budget}
Origin: ${intent.origin}
Arrival: ${arrival}
Special: ${(intent.specialRequests || []).join(", ") || "none"}
`.trim();
  const res = await chat({
    messages: [
      { role: "system", content: ITIN_SYS },
      { role: "user", content: userMsg },
    ],
    json: true,
    temperature: 0.8,
  });
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(raw) as { days?: Array<{ label: string; events: unknown[] }>; summary?: string };
  const days: ItineraryDay[] = (parsed.days || []).map((d, i) => ({
    label: d.label || `Day ${i + 1}`,
    events: (d.events || []).map((e: unknown, j: number) => {
      const ev = e as Record<string, unknown>;
      return {
        id: `ai-${i}-${j}`,
        time: String(ev.time || ev.slot || "—"),
        title: String(ev.title || "Untitled"),
        duration: String(ev.duration || "1h"),
        category: String(ev.category || "chill"),
        note: String(ev.note || ""),
        cost: Number(ev.cost) || 0,
        currency: typeof ev.currency === "string" ? ev.currency : "INR",
      };
    }),
  }));
  return { days, summary: parsed.summary || "" };
}

// ---------- Local picks ----------

const LOCAL_SYS = `You are a local food + culture scout for cities worldwide.
Return 6 specific picks for the given city: restaurants, cafés, walks, bookshops, bars, late-night spots.
Real establishments that exist today, no generic chains. Short opinionated blurbs.

Return ONLY JSON:
{ "picks": [ { "cat": "café", "title": "Ten Belles, Paris", "blurb": "Flat white done right. Small, rammed at 11." } ] }`;

export async function aiLocalPicks(destination: string, party: string): Promise<LocalPick[]> {
  const res = await chat({
    messages: [
      { role: "system", content: LOCAL_SYS },
      { role: "user", content: `City: ${destination}. Party: ${party}.` },
    ],
    json: true,
    temperature: 0.7,
  });
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(raw) as { picks?: LocalPick[] };
  return parsed.picks || [];
}

// ---------- Disruption replan ----------

const REPLAN_SYS = `You are the travel agent's re-planner.
A disruption has hit an in-progress trip. In 2-3 sentences, explain what you did:
what moved, which alternative was booked, any refund. Concrete times and names. No preamble.`;

export async function aiReplan(disruption: Disruption, itinerary: Itinerary, activeDay: number): Promise<string> {
  const dayEvents = itinerary.days[activeDay - 1]?.events || [];
  const userMsg = `
Disruption:
- severity: ${disruption.severity}
- title: ${disruption.title}
- detail: ${disruption.detail}

Day ${activeDay} plan:
${dayEvents.map((e) => `  ${e.time} ${e.title} (${e.duration})`).join("\n")}

Propose the resolution.
`.trim();
  const res = await chat({
    messages: [
      { role: "system", content: REPLAN_SYS },
      { role: "user", content: userMsg },
    ],
    temperature: 0.6,
    maxTokens: 200,
  });
  const data = await res.json();
  return String(data?.choices?.[0]?.message?.content || "").trim();
}

// ---------- Streaming chain-of-thought ----------

const THINK_SYS = `You narrate the thought process of an autonomous worldwide travel agent.
Output 6-8 short action lines, first-person-plural ("Pulling…", "Ranking…", "Cross-checking…").
Each line: one specific action for the given brief. Reference real sources: Skyscanner,
Booking.com, Amadeus GDS, AccuWeather, Google Places, OpenStreetMap. Under 90 characters per line.
One action per line, separated by newlines. No bullets. No numbering.`;

export async function streamThoughts(brief: string, signal?: AbortSignal): Promise<ReadableStream<Uint8Array>> {
  const res = await chat({
    messages: [
      { role: "system", content: THINK_SYS },
      { role: "user", content: brief },
    ],
    temperature: 0.7,
    stream: true,
    signal,
    maxTokens: 400,
  });
  if (!res.body) throw new Error("No stream body");
  return res.body;
}
