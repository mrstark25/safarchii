"use client";

import { useEffect, useRef, useState } from "react";
import type {
  Flight,
  Hotel,
  Intent,
  Itinerary,
  LocalPick,
  Train,
  Weather,
} from "@/lib/types";
import { DISRUPTIONS, getCity } from "@/lib/data";
import { pickCheapestFlight, pickCheapestTrain } from "@/lib/utils";
import { ThinkFeed } from "./ThinkFeed";
import { FlightOffers } from "./FlightOffers";
import { TrainOffers } from "./TrainOffers";
import { HotelGrid } from "./HotelGrid";
import { ItineraryView } from "./ItineraryView";
import { ItineraryActions } from "./ItineraryActions";
import { Disruptions } from "./Disruptions";
import { Booking } from "./Booking";
import { WeatherStrip } from "./WeatherStrip";
import { LocalPicks, SectionHead } from "./LocalPicks";

interface Props {
  query: string;
  runId: number;
  onDone: () => void;
}

interface StageState {
  phase: "idle" | "parsing" | "thinking" | "searching" | "planning" | "complete";
  intent: Intent | null;
  flights: Flight[];
  trains: Train[];
  hotels: Hotel[];
  selectedFlight: Flight | null;
  selectedTrain: Train | null;
  selectedHotel: Hotel | null;
  itinerary: Itinerary | null;
  weather: Weather | null;
  thoughts: string[];
  thoughtsDone: boolean;
  picks: LocalPick[];
  picksFromAI: boolean;
  aiUsed: boolean;
  error?: string;
}

export function AgentStage({ query, runId, onDone }: Props) {
  const [s, setS] = useState<StageState>({
    phase: "parsing",
    intent: null,
    flights: [],
    trains: [],
    hotels: [],
    selectedFlight: null,
    selectedTrain: null,
    selectedHotel: null,
    itinerary: null,
    weather: null,
    thoughts: [],
    thoughtsDone: false,
    picks: [],
    picksFromAI: false,
    aiUsed: false,
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    abortRef.current = ac;
    run(query, ac, setS, onDone);
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    return () => {
      ac.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  const destCity = s.intent ? getCity(s.intent.destination) : null;
  const destName = destCity?.name || "…";

  return (
    <section ref={scrollRef} className="pt-6 pb-24 md:pb-32 flex flex-col gap-10 md:gap-14">
      <SectionHead
        eyebrow={`Agent run · ${new Date().toLocaleTimeString("en-IN")} · ${s.aiUsed ? "AI mode" : "mock mode"}`}
        title={
          <>
            Planning your <span className="italic-accent">{s.intent?.days ?? "?"}-day</span> {destName} trip
          </>
        }
        meta={`Run ID · NB-${runId.toString(16).toUpperCase()}`}
      />

      {s.intent && (
        <div className="flex flex-wrap gap-2">
          <Pill label="Destination" value={destName} />
          <Pill label="Origin" value={s.intent.origin[0].toUpperCase() + s.intent.origin.slice(1)} />
          {s.intent.startDate && s.intent.endDate ? (
            <Pill
              label="Dates"
              value={`${fmtDate(s.intent.startDate)} → ${fmtDate(s.intent.endDate)} · ${s.intent.days}d`}
            />
          ) : (
            <Pill label="Trip" value={`${s.intent.days} days`} />
          )}
          <Pill
            label="Party"
            value={s.intent.groupSize ? `${s.intent.party} · ${s.intent.groupSize}` : s.intent.party}
          />
          <Pill label="Budget" value={s.intent.budget} />
          <Pill label="Transport" value={s.intent.transport} />
          {s.intent.specialRequests.slice(0, 3).map((r, i) => (
            <Pill key={i} label="note" value={r} />
          ))}
        </div>
      )}

      <ThinkFeed lines={s.thoughts} done={s.thoughtsDone} />

      {s.intent?.transport === "train" && s.trains.length > 0 && (
        <div>
          <SectionHead
            eyebrow="Search · trains · IRCTC"
            title={<>Trains the agent would <span className="italic-accent">book on IRCTC</span></>}
            meta={`${s.trains.length} services · cheap > flight`}
          />
          <TrainOffers
            trains={s.trains}
            intent={s.intent}
            selectedId={s.selectedTrain?.id}
            onSelect={(t) => setS((prev) => ({ ...prev, selectedTrain: t }))}
          />
        </div>
      )}

      {s.intent?.transport !== "train" && s.flights.length > 0 && s.intent && (
        <div>
          <SectionHead
            eyebrow="Search · flights"
            title={<>Flights the agent would <span className="italic-accent">book today</span></>}
            meta={`${s.flights.length} offers · ${s.flights[0]?.provider === "skyscanner" ? "live · Skyscanner" : "sample"}`}
          />
          <FlightOffers
            flights={s.flights}
            intent={s.intent}
            selectedId={s.selectedFlight?.id}
            onSelect={(f) => setS((prev) => ({ ...prev, selectedFlight: f }))}
          />
        </div>
      )}

      {s.hotels.length > 0 && s.intent && (
        <div>
          <SectionHead
            eyebrow="Search · stays"
            title={<>Stays ranked for <span className="italic-accent">{s.intent.party}</span></>}
            meta={`${s.hotels.length} curated · ${s.intent.budget} band`}
          />
          <HotelGrid
            hotels={s.hotels}
            intent={s.intent}
            selectedId={s.selectedHotel?.id}
            onSelect={(h) => setS((prev) => ({ ...prev, selectedHotel: h }))}
          />
        </div>
      )}

      {s.itinerary && s.intent && (
        <div>
          <SectionHead
            eyebrow={`Itinerary${s.itinerary.summary ? " · " + s.itinerary.summary.slice(0, 80) : ""}`}
            title={<>Day by day, <span className="italic-accent">paced</span> like a local</>}
            meta={s.weather?.summary || destCity?.climate}
          />
          {s.weather && <WeatherStrip weather={s.weather} />}
          <ItineraryView
            itinerary={s.itinerary}
            climate={s.weather?.summary || destCity?.climate}
          />
          <ItineraryActions
            payload={{
              intent: s.intent,
              itinerary: s.itinerary,
              flight: s.selectedFlight,
              train: s.selectedTrain,
              hotel: s.selectedHotel,
              weather: s.weather,
              picks: s.picks,
            }}
          />
        </div>
      )}

      {s.itinerary && (
        <Disruptions
          disruptions={DISRUPTIONS}
          itinerary={s.itinerary}
          activeDay={1}
          aiAvailable={s.aiUsed}
        />
      )}

      {s.intent && s.phase === "complete" && (
        <div>
          <SectionHead
            eyebrow="Checkout"
            title={<>One tap. <span className="italic-accent">Tickets, hotel, everything.</span></>}
            meta="UPI / cards · provider checkout"
          />
          <Booking
            flight={s.selectedFlight}
            train={s.selectedTrain}
            hotel={s.selectedHotel}
            intent={s.intent}
          />
        </div>
      )}

      {s.picks.length > 0 && <LocalPicks picks={s.picks} aiSourced={s.picksFromAI} />}
    </section>
  );
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <span className="parsed-pill">
      {label} · <b>{value}</b>
    </span>
  );
}

function fmtDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

async function run(
  query: string,
  ac: AbortController,
  setS: React.Dispatch<React.SetStateAction<StageState>>,
  onDone: () => void
) {
  // 1) parse
  setS((s) => ({ ...s, phase: "parsing" }));
  let intent: Intent;
  let aiUsed = false;
  try {
    const res = await fetch("/api/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { intent: Intent; source: string };
    intent = json.intent;
    aiUsed = json.source === "ai";
  } catch (err) {
    if (ac.signal.aborted) return;
    setS((s) => ({ ...s, error: err instanceof Error ? err.message : "parse failed" }));
    return;
  }
  setS((s) => ({ ...s, intent, aiUsed, phase: "thinking" }));

  // 2) streaming thoughts + 3) search in parallel
  const brief = `Destination: ${intent.destination}. ${intent.days} days. Party: ${intent.party}. Budget: ${intent.budget}. Origin: ${intent.origin}. Transport: ${intent.transport}.`;

  const thoughtsPromise = streamThoughts(brief, ac, setS);

  // Search hotels + (trains | flights) in parallel via the server-side proxies.
  // Trains hit IRCTC inventory; flights hit Skyscanner + Booking.com when keys
  // are set, otherwise both fall back to curated mock data.
  setS((s) => ({ ...s, phase: "searching" }));
  const wantsTrain = intent.transport === "train";
  const [flights, trains, hotels, weather] = await Promise.all([
    wantsTrain ? Promise.resolve<Flight[]>([]) : fetchFlights(intent, ac),
    wantsTrain ? fetchTrains(intent, ac) : Promise.resolve<Train[]>([]),
    fetchHotels(intent, ac),
    fetchWeather(intent, ac),
  ]);
  const selectedFlight = pickCheapestFlight(flights);
  const selectedTrain = pickCheapestTrain(trains);
  const selectedHotel = hotels[0] || null;
  setS((s) => ({
    ...s,
    flights,
    trains,
    hotels,
    weather,
    selectedFlight,
    selectedTrain,
    selectedHotel,
  }));

  // 4) itinerary
  setS((s) => ({ ...s, phase: "planning" }));
  try {
    const arrival = selectedTrain
      ? `${selectedTrain.name} #${selectedTrain.number} arriving ${selectedTrain.arrive} at ${selectedTrain.toStation}`
      : selectedFlight
        ? `${selectedFlight.carrier} ${selectedFlight.carrierCode}${selectedFlight.number} arriving ${selectedFlight.arrive} at ${selectedFlight.to}`
        : "flexible";
    const res = await fetch("/api/itinerary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent, arrival }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { itinerary: Itinerary; source: string };
    setS((s) => ({ ...s, itinerary: json.itinerary, aiUsed: aiUsed || json.source === "ai" }));
  } catch {
    if (ac.signal.aborted) return;
  }

  // 5) local picks
  try {
    const res = await fetch("/api/local", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destination: intent.destination, party: intent.party }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { picks: LocalPick[]; source: string };
    setS((s) => ({ ...s, picks: json.picks, picksFromAI: json.source === "ai" }));
  } catch {
    // ignore
  }

  await thoughtsPromise;
  setS((s) => ({ ...s, phase: "complete", thoughtsDone: true }));
  onDone();
}

async function fetchWeather(intent: Intent, ac: AbortController): Promise<Weather | null> {
  try {
    const res = await fetch("/api/weather", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { weather?: Weather | null };
    return json?.weather ?? null;
  } catch {
    return null;
  }
}

async function fetchTrains(intent: Intent, ac: AbortController): Promise<Train[]> {
  try {
    const res = await fetch("/api/trains", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { trains?: Train[] };
    return Array.isArray(json?.trains) ? json.trains : [];
  } catch {
    return [];
  }
}

async function fetchFlights(intent: Intent, ac: AbortController): Promise<Flight[]> {
  try {
    const res = await fetch("/api/flights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { flights?: Flight[] };
    return Array.isArray(json?.flights) ? json.flights : [];
  } catch {
    return [];
  }
}

async function fetchHotels(intent: Intent, ac: AbortController): Promise<Hotel[]> {
  try {
    const res = await fetch("/api/hotels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent }),
      signal: ac.signal,
    });
    const json = (await res.json()) as { hotels?: Hotel[] };
    return Array.isArray(json?.hotels) ? json.hotels : [];
  } catch {
    return [];
  }
}

async function streamThoughts(
  brief: string,
  ac: AbortController,
  setS: React.Dispatch<React.SetStateAction<StageState>>
) {
  try {
    const res = await fetch("/api/think", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brief }),
      signal: ac.signal,
    });
    if (!res.body) return;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let idx: number;
      while ((idx = buf.indexOf("\n\n")) !== -1) {
        const chunk = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        const dataLine = chunk.split("\n").find((l) => l.startsWith("data:"));
        if (!dataLine) continue;
        try {
          const payload = JSON.parse(dataLine.slice(5).trim()) as { line?: string };
          if (payload.line) {
            setS((s) => ({ ...s, thoughts: [...s.thoughts, payload.line as string] }));
          }
        } catch {
          // ignore
        }
      }
    }
    setS((s) => ({ ...s, thoughtsDone: true }));
  } catch {
    // aborted / failed — leave feed as-is
  }
}
