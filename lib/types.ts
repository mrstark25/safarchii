// CitySlug is any lowercased Indian city slug. Known-curated slugs have full data;
// everything else still works — the UI falls back gracefully + Groq fills the gap.
export type CitySlug = string;
export type OriginSlug = string;
export type Party = "solo" | "couple" | "family" | "friends";

export const CURATED_DESTINATIONS = [
  "delhi", "jaipur", "goa", "rishikesh", "gangtok",
  "manali", "agra", "udaipur", "darjeeling", "shimla",
] as const;

export const KNOWN_ORIGINS = [
  "mumbai", "delhi", "bangalore", "kolkata", "chennai", "hyderabad",
  "pune", "ahmedabad", "lucknow", "jaipur", "kochi", "guwahati",
] as const;
export type Budget = "low" | "mid" | "high";
export type Transport = "train" | "flight" | "road";

export interface Intent {
  raw: string;
  destination: CitySlug;
  origin: OriginSlug;
  days: number;
  party: Party;
  budget: Budget;
  transport: Transport;
  specialRequests: string[];
  confidence: number;
  /** ISO date `YYYY-MM-DD`, if the user specified one. */
  startDate?: string;
  /** ISO date `YYYY-MM-DD`, if the user specified one. */
  endDate?: string;
  /** Explicit group size if stated ("4 friends", "family of 5"). */
  groupSize?: number;
}

export type Cabin = "economy" | "premium" | "business" | "first";

export interface FlightFare {
  cabin: Cabin;
  label: string;
  price: number;
  currency: string;
  seatsLeft: number;
}

export interface Flight {
  id: string;
  carrier: string;
  carrierCode: string;
  number: string;
  depart: string;
  arrive: string;
  duration: string;
  from: string; // origin IATA
  to: string;   // destination IATA
  stops: number;
  stopAirports?: string[];
  fares: FlightFare[];
  /** Provider deep-link to the exact booking page for this flight. */
  bookingUrl?: string;
  /** Which provider this offer came from — shown on the Book CTA. */
  provider?: "skyscanner" | "booking" | "mock";
}

export type TrainClass = "1A" | "2A" | "3A" | "SL" | "CC" | "EC" | "EA" | "GN";

export interface TrainFare {
  cls: TrainClass;
  label: string;
  price: number;
  currency: string;
  available: number;
}

export interface Train {
  id: string;
  number: string;
  name: string;
  depart: string;
  arrive: string;
  duration: string;
  fromStation: string;
  fromCode: string;
  toStation: string;
  toCode: string;
  daysOfRun: string;
  fares: TrainFare[];
  /** Deep-link to IRCTC booking page for this exact train. */
  bookingUrl?: string;
  provider?: "irctc" | "mock";
}

export interface Hotel {
  id: string;
  name: string;
  area: string;
  rating: number;
  reviews: number;
  pricePerNight: number;
  currency: string;
  familyFriendly: boolean;
  tags: string[];
  walkTo: string[];
  image: string;
  /** Provider deep-link to the exact booking page for this hotel. */
  bookingUrl?: string;
  /** Which provider this listing came from — shown on the Book CTA. */
  provider?: "booking" | "mock";
  /** Real photo URL when returned by the provider. */
  photoUrl?: string;
}

export type Slot = "morning" | "breakfast" | "afternoon" | "evening" | "night";

export interface ItineraryEvent {
  id: string;
  time: string;
  title: string;
  duration: string;
  category: string;
  note: string;
  cost: number;
  currency?: string;
}

export interface ItineraryDay {
  label: string;
  events: ItineraryEvent[];
}

export interface Itinerary {
  days: ItineraryDay[];
  summary: string;
}

export interface Disruption {
  id: string;
  severity: "info" | "warning" | "critical";
  title: string;
  detail: string;
  resolution: {
    label: string;
    outcome: string;
  };
}

export interface LocalPick {
  cat: string;
  title: string;
  blurb: string;
}

export interface WeatherDay {
  /** ISO date `YYYY-MM-DD`. */
  date: string;
  /** "Mon", "Tue" … */
  weekday: string;
  /** Daily min in °C. */
  minC: number;
  /** Daily max in °C. */
  maxC: number;
  /** Provider-supplied condition text, e.g. "Light rain". */
  condition: string;
  /** Provider icon URL (https). May be empty if unavailable. */
  iconUrl: string;
  /** % chance of measurable rain (0–100). */
  chanceOfRain: number;
  /** Daily total precipitation in millimetres. */
  precipMm: number;
  /** Average humidity %. */
  humidity: number;
  /** Sustained wind in km/h. */
  windKph: number;
  /** Sunrise local time, e.g. "06:23 AM". May be empty. */
  sunrise: string;
  /** Sunset local time, e.g. "07:14 PM". May be empty. */
  sunset: string;
}

export interface Weather {
  city: string;
  region: string;
  country: string;
  /** ISO 8601 local timestamp at the destination. */
  localtime: string;
  /** Up to 14 days of forecast — covers full free-tier window. */
  days: WeatherDay[];
  /** One-line agent-friendly summary, derived from the forecast. */
  summary: string;
  /** Whether the requested travel window is inside the forecast horizon. */
  insideHorizon: boolean;
}

export interface City {
  name: string;
  slug: CitySlug;
  country: string;
  tagline: string;
  hero: string;
  airports: string[];
  currency: string;
  climate: string;
}
