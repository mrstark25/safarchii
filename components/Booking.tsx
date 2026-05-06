"use client";

import type { Flight, Hotel, Intent, Train } from "@/lib/types";
import { money } from "@/lib/utils";
import { getCity, getIrctcStation } from "@/lib/data";

interface Props {
  flight: Flight | null;
  train?: Train | null;
  hotel: Hotel | null;
  intent: Intent;
}

// Skyscanner fallback URL — uses Skyscanner's actual URL scheme:
//   /transport/flights/{orig-iata}/{dest-iata}/{YYMMDD}/{YYMMDD?}/?adults=N&rtn=1
// Falls back to the destination city's /flights-to page if no flight selected.
function skyscannerFallback(
  flight: Flight | null,
  intent: Intent,
  travellers: number,
): string {
  if (!flight || !flight.from || !flight.to) {
    // no selection — land on a destination page so the user can search
    const destSlug = intent.destination.toLowerCase().replace(/\s+/g, "-");
    return `https://www.skyscanner.net/flights-to/${destSlug}/`;
  }

  const origin = flight.from.toLowerCase();
  const dest = flight.to.toLowerCase();
  const depart = intent.startDate ? toYYMMDD(intent.startDate) : "";
  const ret = intent.endDate ? toYYMMDD(intent.endDate) : "";

  let path = `/transport/flights/${origin}/${dest}/`;
  if (depart) path += `${depart}/`;
  if (ret) path += `${ret}/`;

  const params = new URLSearchParams({
    adults: String(Math.max(1, travellers)),
    rtn: ret ? "1" : "0",
    cabinclass: "economy",
    children: "0",
    infants: "0",
  });

  return `https://www.skyscanner.net${path}?${params.toString()}`;
}

function toYYMMDD(iso: string): string {
  // "2026-05-15" -> "260515"
  return iso.replace(/-/g, "").slice(2);
}

function irctcSearchUrl(train: Train, intent: Intent): string {
  const from = getIrctcStation(intent.origin);
  const to = getIrctcStation(intent.destination);
  if (!from || !to) return "https://www.irctc.co.in/";
  const date = intent.startDate ? toDDMMYYYY(intent.startDate) : "";
  const params = new URLSearchParams({
    fromStation: from.code,
    toStation: to.code,
    journeyDate: date,
    journeyClass: train.fares[0]?.cls || "3A",
    journeyQuota: "GN",
  });
  return `https://www.irctc.co.in/nget/train-search?${params.toString()}`;
}

function toDDMMYYYY(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function bookingFallback(dest: string, checkIn?: string, checkOut?: string, adults = 2, rooms = 1): string {
  const u = new URL("https://www.booking.com/searchresults.html");
  u.searchParams.set("ss", dest);
  if (checkIn) u.searchParams.set("checkin", checkIn);
  if (checkOut) u.searchParams.set("checkout", checkOut);
  u.searchParams.set("group_adults", String(adults));
  u.searchParams.set("no_rooms", String(rooms));
  return u.toString();
}

export function Booking({ flight, train, hotel, intent }: Props) {
  const days = intent.days;
  const travellers = intent.groupSize ?? (intent.party === "family" ? 4 : intent.party === "couple" ? 2 : 1);
  const destName = getCity(intent.destination).name;
  const useTrain = intent.transport === "train" && Boolean(train);

  // Choose primary transport line: train (when intent says so) or flight.
  const minFlightFare = flight ? flight.fares.reduce((a, b) => (a.price < b.price ? a : b)) : null;
  const minTrainFare = train ? train.fares.reduce((a, b) => (a.price < b.price ? a : b)) : null;

  const transportLabel = useTrain
    ? `${train!.name} · ${train!.fromCode}→${train!.toCode}`
    : flight
      ? `${flight.carrier} · ${flight.from}→${flight.to}`
      : "Transport";
  const transportSub = useTrain
    ? `Dep ${train!.depart} · ${minTrainFare?.cls} ${minTrainFare?.label} · ×${travellers}`
    : flight
      ? `Dep ${flight.depart} · ${minFlightFare?.label} · ×${travellers}`
      : "—";
  const transportPrice = useTrain
    ? (minTrainFare?.price ?? 0) * travellers
    : (minFlightFare?.price ?? 0) * travellers;
  const transportCurrency = useTrain
    ? (minTrainFare?.currency ?? "INR")
    : (minFlightFare?.currency ?? "INR");

  const nights = Math.max(1, days - 1);
  const hotelPrice = hotel ? hotel.pricePerNight * nights : 0;
  const hotelCurrency = hotel?.currency || "INR";
  const total = transportPrice + hotelPrice;

  const transportUrl = useTrain
    ? train!.bookingUrl || irctcSearchUrl(train!, intent)
    : flight?.bookingUrl || skyscannerFallback(flight, intent, travellers);
  const transportProvider = useTrain
    ? "IRCTC"
    : flight?.provider === "booking"
      ? "Booking.com"
      : "Skyscanner";
  const hotelUrl =
    hotel?.bookingUrl ||
    bookingFallback(destName, intent.startDate, intent.endDate, travellers, intent.party === "family" ? 2 : 1);

  const hotelProvider = "Booking.com";

  return (
    <section className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-6">
      {/* Invoice */}
      <div className="bg-surface-raised border border-hairline rounded-3xl p-8 shadow-soft">
        <h3 className="font-serif text-3xl mb-5">Your bundled quote</h3>
        <InvoiceLine
          label={transportLabel}
          sub={transportSub}
          value={money(transportPrice, transportCurrency)}
        />
        <InvoiceLine
          label={hotel ? hotel.name : "Stay"}
          sub={hotel ? `${nights} night${nights > 1 ? "s" : ""} · ${hotel.area}` : "—"}
          value={money(hotelPrice, hotelCurrency)}
        />
        <div className="grid grid-cols-[1fr_auto] pt-5 mt-5 border-t-2 border-ink font-serif text-3xl items-baseline">
          <span>Estimate</span>
          <span className="text-plum font-medium">{money(total, "INR")}</span>
        </div>
        <p className="mt-6 text-sm text-ink-muted leading-relaxed">
          {useTrain
            ? "Train inventory, fares, and class availability come from IRCTC."
            : "Flights and hotels come from Skyscanner and Booking.com."}{" "}
          When you hit a <span className="italic text-ink">Book</span> button, we send you to the provider&apos;s
          checkout for that exact offer — Safarchii never touches your card.
        </p>
      </div>

      {/* Handoff card */}
      <div className="relative bg-gradient-to-br from-ink via-[oklch(22%_0.05_320)] to-plum text-bone rounded-3xl p-7 overflow-hidden flex flex-col gap-4">
        <div
          aria-hidden
          className="absolute -top-[30%] -left-[15%] w-[360px] h-[360px] rounded-full"
          style={{ background: "radial-gradient(circle, oklch(74% 0.17 60 / 0.35), transparent 60%)" }}
        />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.15em] opacity-85">
            <span className="w-1.5 h-1.5 rounded-full bg-saffron" />
            Booking handoff
          </div>
          <span className="font-mono text-[0.66rem] uppercase tracking-[0.1em] opacity-60">
            Your card stays with the provider
          </span>
        </div>

        <div className="relative">
          <div className="font-serif text-[2.75rem] leading-none">{money(total, "INR")}</div>
          <div className="font-mono text-[0.72rem] opacity-70 mt-1 tracking-widest">
            ESTIMATED · FINAL PRICING AT PROVIDER CHECKOUT
          </div>
        </div>

        <div className="relative flex flex-col gap-2.5">
          <a
            href={transportUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn bg-bone text-ink hover:bg-saffron justify-between font-medium"
          >
            {useTrain ? "Book train on" : "Book flight on"} {transportProvider}
            <span className="arrow">→</span>
          </a>
          <a
            href={hotelUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn bg-white/10 text-bone hover:bg-white/20 backdrop-blur justify-between font-medium border border-white/20"
          >
            Book stay on {hotelProvider}
            <span className="arrow">→</span>
          </a>
        </div>

        <p className="relative text-[0.72rem] opacity-60 leading-relaxed pt-2 border-t border-white/10">
          Card + Apple Pay + Google Pay accepted at both providers. Safarchii may earn an affiliate
          commission when you complete a booking — no surcharge to you.
        </p>
      </div>
    </section>
  );
}

function InvoiceLine({
  label,
  sub,
  value,
}: {
  label: string;
  sub: string;
  value: string;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-4 py-3 border-b border-dashed border-hairline">
      <div>
        <div>{label}</div>
        <div className="text-xs text-ink-muted mt-0.5">{sub}</div>
      </div>
      <div className="font-mono font-medium">{value}</div>
    </div>
  );
}
