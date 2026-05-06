import type { City, Disruption, Flight, Hotel, ItineraryEvent, Train } from "./types";

// ──────────────────────────────────────────────────────────
// Cities — curated metadata for destinations + origins
// ──────────────────────────────────────────────────────────

export const CITIES: Record<string, City> = {
  paris: {
    name: "Paris",
    slug: "paris",
    country: "France",
    tagline: "Zinc rooftops, Seine light, and a coffee order that takes four minutes.",
    hero: "linear-gradient(135deg, #fce7f3 0%, #c026d3 55%, #4a044e 100%)",
    airports: ["CDG", "ORY"],
    currency: "INR",
    climate: "Mild spring (10–18°C). Light rain most afternoons. Carry a layer.",
  },
  london: {
    name: "London",
    slug: "london",
    country: "United Kingdom",
    tagline: "Grey skies, golden pubs, and a fifty-mile museum crawl.",
    hero: "linear-gradient(135deg, #e0e7ff 0%, #4f46e5 55%, #1e1b4b 100%)",
    airports: ["LHR", "LGW", "STN", "LCY"],
    currency: "INR",
    climate: "Cool and damp (6–14°C). Proper shoes. The Tube is faster than you think.",
  },
  "new york": {
    name: "New York",
    slug: "new york",
    country: "United States",
    tagline: "Sidewalk steam, bodega coffee, and a city that negotiates with you at 3am.",
    hero: "linear-gradient(135deg, #fef3c7 0%, #f59e0b 55%, #451a03 100%)",
    airports: ["JFK", "LGA", "EWR"],
    currency: "INR",
    climate: "Crisp spring (8–18°C). Windy near the rivers. Evenings bite.",
  },
  tokyo: {
    name: "Tokyo",
    slug: "tokyo",
    country: "Japan",
    tagline: "Vending-machine mornings, alley izakayas, and trains that bow first.",
    hero: "linear-gradient(135deg, #fecdd3 0%, #e11d48 55%, #4c0519 100%)",
    airports: ["HND", "NRT"],
    currency: "INR",
    climate: "Sakura window (13–20°C). Pollen season — bring a mask if sensitive.",
  },
  bali: {
    name: "Bali",
    slug: "bali",
    country: "Indonesia",
    tagline: "Rice-terrace sunrises, canggu flat whites, and ubud on a scooter.",
    hero: "linear-gradient(135deg, #bbf7d0 0%, #059669 55%, #052e16 100%)",
    airports: ["DPS"],
    currency: "INR",
    climate: "Humid tropical (24–32°C). Late-afternoon rain. SPF 50.",
  },
  bangkok: {
    name: "Bangkok",
    slug: "bangkok",
    country: "Thailand",
    tagline: "Boat noodles at 10pm, sky-bar skylines, and air-con that saves lives.",
    hero: "linear-gradient(135deg, #fef3c7 0%, #d97706 55%, #78350f 100%)",
    airports: ["BKK", "DMK"],
    currency: "INR",
    climate: "Hot (27–35°C). Stay hydrated. Skytrain > taxi after 16:00.",
  },
  lisbon: {
    name: "Lisbon",
    slug: "lisbon",
    country: "Portugal",
    tagline: "Tiled façades, pastel de nata, and miradouros that demand a pause.",
    hero: "linear-gradient(135deg, #fed7aa 0%, #ea580c 55%, #431407 100%)",
    airports: ["LIS"],
    currency: "INR",
    climate: "Mild (14–22°C). Wind up the hills. Sunset wins.",
  },
  istanbul: {
    name: "Istanbul",
    slug: "istanbul",
    country: "Türkiye",
    tagline: "Bosphorus ferries, simit mornings, and two continents before lunch.",
    hero: "linear-gradient(135deg, #fee2e2 0%, #dc2626 55%, #450a0a 100%)",
    airports: ["IST", "SAW"],
    currency: "INR",
    climate: "Crisp (10–18°C). Wind from the strait. Layer up.",
  },
  dubai: {
    name: "Dubai",
    slug: "dubai",
    country: "United Arab Emirates",
    tagline: "Skyline of mirrors, spice-souk mornings, and dune horizons at dusk.",
    hero: "linear-gradient(135deg, #fef3c7 0%, #d97706 55%, #431407 100%)",
    airports: ["DXB", "DWC"],
    currency: "INR",
    climate: "Warm (24–34°C). Desert cool at night. Modest dress in old town.",
  },
  singapore: {
    name: "Singapore",
    slug: "singapore",
    country: "Singapore",
    tagline: "Hawker-centre dawns, supertree evenings, and MRT on a razor clock.",
    hero: "linear-gradient(135deg, #cffafe 0%, #0891b2 55%, #083344 100%)",
    airports: ["SIN"],
    currency: "INR",
    climate: "Hot + humid (26–32°C). Rain every afternoon. Walk between malls.",
  },
  barcelona: {
    name: "Barcelona",
    slug: "barcelona",
    country: "Spain",
    tagline: "Gaudí silhouettes, vermouth hours, and tapas that never really end.",
    hero: "linear-gradient(135deg, #fde68a 0%, #d97706 55%, #451a03 100%)",
    airports: ["BCN"],
    currency: "INR",
    climate: "Warm (16–24°C). Siesta is real. Dinner after 21:00.",
  },
  rome: {
    name: "Rome",
    slug: "rome",
    country: "Italy",
    tagline: "Travertine light, carbonara arguments, and a fountain on every corner.",
    hero: "linear-gradient(135deg, #fef3c7 0%, #b45309 55%, #451a03 100%)",
    airports: ["FCO", "CIA"],
    currency: "INR",
    climate: "Mild (12–22°C). Cobblestones — not heels.",
  },
  // ── Kept for continuity with India queries ──
  delhi: {
    name: "Delhi",
    slug: "delhi",
    country: "India",
    tagline: "Mughal bones, startup muscle, and street food at 2am.",
    hero: "linear-gradient(135deg, #f5a26b 0%, #c94277 55%, #4a1942 100%)",
    airports: ["DEL"],
    currency: "INR",
    climate: "Warm and dry in April (28–38°C). Light cottons.",
  },
  goa: {
    name: "Goa",
    slug: "goa",
    country: "India",
    tagline: "Susegad afternoons, Portuguese tile, and quiet north beaches.",
    hero: "linear-gradient(135deg, #7dd3fc 0%, #0ea5e9 50%, #0c4a6e 100%)",
    airports: ["GOI", "GOX"],
    currency: "INR",
    climate: "Humid pre-monsoon (28–33°C). Evenings by the water.",
  },
};

export function getCity(slug: string): City {
  const key = slug.toLowerCase().trim();
  if (CITIES[key]) return CITIES[key];
  const name = slug
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
  return {
    name,
    slug: key,
    country: "—",
    tagline: "A destination the agent is sourcing live through Skyscanner + Booking.com.",
    hero: "linear-gradient(135deg, #e5e7eb 0%, #64748b 55%, #1e293b 100%)",
    airports: [],
    currency: "INR",
    climate: "Live weather + season briefing will appear after first real fetch.",
  };
}

// ──────────────────────────────────────────────────────────
// Flights — sample inventory for ~8 routes, generic fallback otherwise
// ──────────────────────────────────────────────────────────

const INR = "INR";

export const FLIGHTS: Record<string, Flight[]> = {
  "london-paris": [
    {
      id: "BA307",
      carrier: "British Airways",
      carrierCode: "BA",
      number: "307",
      depart: "08:40",
      arrive: "11:10",
      duration: "1h 30m",
      from: "LHR",
      to: "CDG",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy", price: 10600, currency: INR, seatsLeft: 14 },
        { cabin: "premium", label: "Premium", price: 26400, currency: INR, seatsLeft: 6 },
      ],
    },
    {
      id: "AF1781",
      carrier: "Air France",
      carrierCode: "AF",
      number: "1781",
      depart: "10:15",
      arrive: "12:45",
      duration: "1h 30m",
      from: "LHR",
      to: "CDG",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy", price: 11800, currency: INR, seatsLeft: 23 },
        { cabin: "business", label: "Business", price: 40600, currency: INR, seatsLeft: 3 },
      ],
    },
    {
      id: "U24561",
      carrier: "easyJet",
      carrierCode: "U2",
      number: "4561",
      depart: "06:25",
      arrive: "08:55",
      duration: "1h 30m",
      from: "LGW",
      to: "CDG",
      stops: 0,
      fares: [{ cabin: "economy", label: "Standard", price: 6150, currency: INR, seatsLeft: 32 }],
    },
  ],
  "new york-london": [
    {
      id: "BA178",
      carrier: "British Airways",
      carrierCode: "BA",
      number: "178",
      depart: "20:10",
      arrive: "08:00+1",
      duration: "6h 50m",
      from: "JFK",
      to: "LHR",
      stops: 0,
      fares: [
        { cabin: "economy", label: "World Traveller", price: 50800, currency: INR, seatsLeft: 18 },
        { cabin: "premium", label: "Premium Economy", price: 102900, currency: INR, seatsLeft: 5 },
        { cabin: "business", label: "Club World", price: 263950, currency: INR, seatsLeft: 2 },
      ],
    },
    {
      id: "VS26",
      carrier: "Virgin Atlantic",
      carrierCode: "VS",
      number: "26",
      depart: "18:45",
      arrive: "06:45+1",
      duration: "7h 00m",
      from: "JFK",
      to: "LHR",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy Classic", price: 48800, currency: INR, seatsLeft: 22 },
        { cabin: "premium", label: "Premium", price: 97950, currency: INR, seatsLeft: 7 },
      ],
    },
  ],
  "new york-paris": [
    {
      id: "AF007",
      carrier: "Air France",
      carrierCode: "AF",
      number: "007",
      depart: "19:30",
      arrive: "08:55+1",
      duration: "7h 25m",
      from: "JFK",
      to: "CDG",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy", price: 54600, currency: INR, seatsLeft: 16 },
        { cabin: "business", label: "Business", price: 281350, currency: INR, seatsLeft: 4 },
      ],
    },
  ],
  "london-bali": [
    {
      id: "SQ321",
      carrier: "Singapore Airlines",
      carrierCode: "SQ",
      number: "321 / 938",
      depart: "22:15",
      arrive: "22:55+1",
      duration: "17h 40m",
      from: "LHR",
      to: "DPS",
      stops: 1,
      stopAirports: ["SIN"],
      fares: [
        { cabin: "economy", label: "Economy", price: 75700, currency: INR, seatsLeft: 28 },
        { cabin: "premium", label: "Premium", price: 152700, currency: INR, seatsLeft: 8 },
      ],
    },
    {
      id: "QR004",
      carrier: "Qatar Airways",
      carrierCode: "QR",
      number: "004 / 962",
      depart: "15:20",
      arrive: "18:30+1",
      duration: "20h 10m",
      from: "LHR",
      to: "DPS",
      stops: 1,
      stopAirports: ["DOH"],
      fares: [
        { cabin: "economy", label: "Economy", price: 65150, currency: INR, seatsLeft: 41 },
        { cabin: "business", label: "Qsuite", price: 355250, currency: INR, seatsLeft: 2 },
      ],
    },
  ],
  "tokyo-bali": [
    {
      id: "GA881",
      carrier: "Garuda Indonesia",
      carrierCode: "GA",
      number: "881",
      depart: "11:00",
      arrive: "17:30",
      duration: "7h 30m",
      from: "NRT",
      to: "DPS",
      stops: 0,
      fares: [{ cabin: "economy", label: "Economy", price: 40000, currency: INR, seatsLeft: 33 }],
    },
  ],
  "dubai-tokyo": [
    {
      id: "EK318",
      carrier: "Emirates",
      carrierCode: "EK",
      number: "318",
      depart: "03:05",
      arrive: "17:00",
      duration: "9h 55m",
      from: "DXB",
      to: "HND",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy", price: 57100, currency: INR, seatsLeft: 19 },
        { cabin: "business", label: "Business", price: 239050, currency: INR, seatsLeft: 4 },
      ],
    },
  ],
  "singapore-tokyo": [
    {
      id: "SQ638",
      carrier: "Singapore Airlines",
      carrierCode: "SQ",
      number: "638",
      depart: "09:25",
      arrive: "17:10",
      duration: "6h 45m",
      from: "SIN",
      to: "HND",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy", price: 42350, currency: INR, seatsLeft: 27 },
        { cabin: "premium", label: "Premium", price: 92950, currency: INR, seatsLeft: 6 },
      ],
    },
  ],
  "london-lisbon": [
    {
      id: "TP1365",
      carrier: "TAP Air Portugal",
      carrierCode: "TP",
      number: "1365",
      depart: "07:10",
      arrive: "09:45",
      duration: "2h 35m",
      from: "LHR",
      to: "LIS",
      stops: 0,
      fares: [
        { cabin: "economy", label: "Economy", price: 10300, currency: INR, seatsLeft: 36 },
        { cabin: "business", label: "Executive", price: 40500, currency: INR, seatsLeft: 5 },
      ],
    },
  ],
};

/**
 * Generate a plausible sample flight list for a route we don't have in FLIGHTS.
 * Used only for the mock fallback — real inventory comes from Skyscanner when RAPIDAPI_KEY is set.
 */
export function synthFlights(originCode: string, destCode: string): Flight[] {
  const carriers = [
    { name: "Worldwide Air", code: "WA" },
    { name: "Aurora Connect", code: "AC" },
    { name: "Sky Bridge", code: "SB" },
  ];
  const basePrice = 18000 + Math.floor(Math.random() * 22000);
  return carriers.map((c, i) => ({
    id: `${c.code}${100 + i}`,
    carrier: c.name,
    carrierCode: c.code,
    number: `${100 + i * 7}`,
    depart: ["08:30", "12:15", "19:40"][i],
    arrive: ["11:45", "15:20", "22:55"][i],
    duration: ["3h 15m", "3h 05m", "3h 15m"][i],
    from: originCode,
    to: destCode,
    stops: i === 2 ? 1 : 0,
    stopAirports: i === 2 ? ["???"] : undefined,
    fares: [
      { cabin: "economy" as const, label: "Economy", price: basePrice + i * 4500, currency: INR, seatsLeft: 20 - i * 5 },
      { cabin: "premium" as const, label: "Premium", price: Math.round(basePrice * 2.4 + i * 3500), currency: INR, seatsLeft: 6 - i },
    ],
  }));
}

// ──────────────────────────────────────────────────────────
// Hotels — sample inventory for fallback. Live inventory comes from Booking.com.
// ──────────────────────────────────────────────────────────

export const HOTELS: Record<string, Hotel[]> = {
  paris: [
    {
      id: "h-par-01",
      name: "Hôtel Fabric",
      area: "11e arr. · Oberkampf",
      rating: 4.6,
      reviews: 1842,
      pricePerNight: 15300,
      currency: "INR",
      familyFriendly: false,
      tags: ["industrial-chic", "rooftop", "breakfast"],
      walkTo: ["Bastille — 9 min", "Le Marais — 14 min"],
      image: "linear-gradient(135deg, #fce7f3, #be185d)",
    },
    {
      id: "h-par-02",
      name: "Le Pavillon des Lettres",
      area: "8e arr. · Saint-Honoré",
      rating: 4.8,
      reviews: 612,
      pricePerNight: 34200,
      currency: "INR",
      familyFriendly: true,
      tags: ["boutique", "library rooms", "couples"],
      walkTo: ["Place de la Concorde — 6 min", "Tuileries — 8 min"],
      image: "linear-gradient(135deg, #fef3c7, #b45309)",
    },
    {
      id: "h-par-03",
      name: "Generator Paris",
      area: "10e arr. · Canal Saint-Martin",
      rating: 4.3,
      reviews: 3108,
      pricePerNight: 6300,
      currency: "INR",
      familyFriendly: false,
      tags: ["hostel + private rooms", "canal view"],
      walkTo: ["Gare du Nord — 7 min", "Canal Saint-Martin — 4 min"],
      image: "linear-gradient(135deg, #e9d5ff, #7e22ce)",
    },
  ],
  london: [
    {
      id: "h-lon-01",
      name: "The Hoxton, Shoreditch",
      area: "Shoreditch",
      rating: 4.6,
      reviews: 2890,
      pricePerNight: 19800,
      currency: "INR",
      familyFriendly: false,
      tags: ["design-led", "hoxton grill", "free wifi"],
      walkTo: ["Liverpool Street — 8 min", "Old Spitalfields — 6 min"],
      image: "linear-gradient(135deg, #fef3c7, #b45309)",
    },
    {
      id: "h-lon-02",
      name: "The Hoxton, Southwark",
      area: "Southwark",
      rating: 4.5,
      reviews: 1240,
      pricePerNight: 17600,
      currency: "INR",
      familyFriendly: true,
      tags: ["riverside", "seabird rooftop"],
      walkTo: ["Tate Modern — 6 min", "Borough Market — 10 min"],
      image: "linear-gradient(135deg, #e0e7ff, #3730a3)",
    },
  ],
  tokyo: [
    {
      id: "h-tok-01",
      name: "Trunk Hotel Yoyogi Park",
      area: "Shibuya · Yoyogi",
      rating: 4.8,
      reviews: 612,
      pricePerNight: 31700,
      currency: "INR",
      familyFriendly: false,
      tags: ["design", "park view", "natural wine bar"],
      walkTo: ["Yoyogi Park — 2 min", "Harajuku — 10 min"],
      image: "linear-gradient(135deg, #fecdd3, #be123c)",
    },
    {
      id: "h-tok-02",
      name: "Muji Hotel Ginza",
      area: "Ginza",
      rating: 4.7,
      reviews: 1480,
      pricePerNight: 24700,
      currency: "INR",
      familyFriendly: true,
      tags: ["minimalist", "muji everything"],
      walkTo: ["Ginza station — 1 min", "Tsukiji outer market — 18 min"],
      image: "linear-gradient(135deg, #f3f4f6, #44403c)",
    },
  ],
  bali: [
    {
      id: "h-bal-01",
      name: "Bisma Eight",
      area: "Ubud",
      rating: 4.8,
      reviews: 2104,
      pricePerNight: 18100,
      currency: "INR",
      familyFriendly: true,
      tags: ["jungle view pool", "spa", "yoga"],
      walkTo: ["Ubud Market — 8 min", "Campuhan Ridge — 12 min"],
      image: "linear-gradient(135deg, #bbf7d0, #047857)",
    },
    {
      id: "h-bal-02",
      name: "COMO Uma Canggu",
      area: "Canggu",
      rating: 4.9,
      reviews: 810,
      pricePerNight: 40300,
      currency: "INR",
      familyFriendly: true,
      tags: ["beachfront", "surf school", "COMO Shambhala spa"],
      walkTo: ["Echo Beach — 1 min"],
      image: "linear-gradient(135deg, #cffafe, #0e7490)",
    },
  ],
  lisbon: [
    {
      id: "h-lis-01",
      name: "Memmo Alfama",
      area: "Alfama",
      rating: 4.7,
      reviews: 1320,
      pricePerNight: 20300,
      currency: "INR",
      familyFriendly: false,
      tags: ["rooftop infinity pool", "tejo views"],
      walkTo: ["Sé Cathedral — 4 min", "Castelo de São Jorge — 14 min"],
      image: "linear-gradient(135deg, #fed7aa, #c2410c)",
    },
  ],
  "new york": [
    {
      id: "h-nyc-01",
      name: "The Greenwich Hotel",
      area: "Tribeca",
      rating: 4.9,
      reviews: 920,
      pricePerNight: 68100,
      currency: "INR",
      familyFriendly: true,
      tags: ["bamboo pool", "locanda verde", "celeb-low-key"],
      walkTo: ["Washington Sq — 14 min", "Chambers St — 4 min"],
      image: "linear-gradient(135deg, #fef3c7, #b45309)",
    },
    {
      id: "h-nyc-02",
      name: "Moxy Chelsea",
      area: "Chelsea",
      rating: 4.5,
      reviews: 2480,
      pricePerNight: 24700,
      currency: "INR",
      familyFriendly: false,
      tags: ["rooftop bar", "flower market views"],
      walkTo: ["Herald Sq — 6 min", "High Line — 11 min"],
      image: "linear-gradient(135deg, #dbeafe, #1e3a8a)",
    },
  ],
};

export function synthHotels(destination: string): Hotel[] {
  // Placeholder cards for mock mode — real inventory from Booking.com when RAPIDAPI_KEY is set.
  const destName = destination.charAt(0).toUpperCase() + destination.slice(1);
  return [
    {
      id: `synth-${destination}-01`,
      name: `Boutique stays in central ${destName}`,
      area: "Sample · live inventory via Booking.com",
      rating: 4.6,
      reviews: 1200,
      pricePerNight: 13900,
      currency: "INR",
      familyFriendly: true,
      tags: ["sample", "click to see live"],
      walkTo: [],
      image: "linear-gradient(135deg, #f1f5f9, #475569)",
    },
    {
      id: `synth-${destination}-02`,
      name: `Family-friendly ${destName} resort`,
      area: "Sample · live inventory via Booking.com",
      rating: 4.7,
      reviews: 820,
      pricePerNight: 20300,
      currency: "INR",
      familyFriendly: true,
      tags: ["sample", "click to see live"],
      walkTo: [],
      image: "linear-gradient(135deg, #fce7f3, #9f1239)",
    },
    {
      id: `synth-${destination}-03`,
      name: `Budget hostel · ${destName}`,
      area: "Sample · live inventory via Booking.com",
      rating: 4.3,
      reviews: 2140,
      pricePerNight: 4800,
      currency: "INR",
      familyFriendly: false,
      tags: ["sample", "click to see live"],
      walkTo: [],
      image: "linear-gradient(135deg, #ecfccb, #365314)",
    },
  ];
}

// ──────────────────────────────────────────────────────────
// Experience seed data (itineraries filled in live by Groq)
// ──────────────────────────────────────────────────────────

export const EXPERIENCES: Record<string, ItineraryEvent[]> = {
  paris: [
    { id: "e-par-01", time: "09:30", title: "Musée d'Orsay, early entry", duration: "3h", category: "culture", note: "Book a 09:30 slot — empty until 10:30. Impressionists on level 5.", cost: 1850 },
    { id: "e-par-02", time: "13:00", title: "Lunch at Bouillon Pigalle", duration: "1h 30m", category: "food", note: "No reservations. Get there by 12:45 or queue for 40 min. Leeks vinaigrette starter.", cost: 2150 },
    { id: "e-par-03", time: "16:00", title: "Canal Saint-Martin walk", duration: "2h", category: "chill", note: "Start at Place de la République, drift north. Coffee at Ten Belles.", cost: 650 },
    { id: "e-par-04", time: "20:30", title: "Dinner at Le Servan", duration: "2h", category: "food", note: "Reserve 2 weeks ahead. Sisters-run, fusion-tinged, Paris at its best.", cost: 6450 },
  ],
  london: [
    { id: "e-lon-01", time: "10:00", title: "Tate Modern — Turbine Hall", duration: "2h", category: "culture", note: "Free entry. The current installation is usually the most talked-about thing in town.", cost: 0 },
    { id: "e-lon-02", time: "13:00", title: "Lunch in Borough Market", duration: "1h 30m", category: "food", note: "Padella (queue is real but fast). Bread Ahead doughnut after.", cost: 1850 },
    { id: "e-lon-03", time: "17:00", title: "Columbia Road walk + pub", duration: "2h 30m", category: "chill", note: "The flower market is Sunday only. Any other day it's quiet East End lanes + The Royal Oak.", cost: 1500 },
  ],
  tokyo: [
    { id: "e-tok-01", time: "06:30", title: "Tsukiji outer market breakfast", duration: "2h", category: "food", note: "Tamagoyaki at Yamacho. Uni bowl at Kagura-suisan. Cash accepted at most stalls.", cost: 2300 },
    { id: "e-tok-02", time: "11:00", title: "teamLab Planets", duration: "2h", category: "art", note: "Buy tickets 3+ days ahead. Wear rolled-up trousers — you walk through water.", cost: 2650 },
    { id: "e-tok-03", time: "19:30", title: "Yakitori hop · Omoide Yokocho", duration: "2h", category: "food", note: "Small, smoky, brilliant. Cash only at most. Start at Asadachi.", cost: 3750 },
  ],
  bali: [
    { id: "e-bal-01", time: "06:30", title: "Campuhan Ridge walk", duration: "1h 30m", category: "chill", note: "Ubud — start before the heat. Ends at Karsa Kafé for breakfast.", cost: 500 },
    { id: "e-bal-02", time: "15:00", title: "Tegallalang rice terraces", duration: "2h", category: "view", note: "Hire a scooter or driver. Skip the swings — overpriced tourist trap.", cost: 1000 },
    { id: "e-bal-03", time: "18:30", title: "Jimbaran Bay seafood sunset", duration: "2h", category: "food", note: "Menega Café. Sand under your feet, fresh grilled snapper.", cost: 2650 },
  ],
  "new york": [
    { id: "e-nyc-01", time: "10:30", title: "Whitney Museum", duration: "2h 30m", category: "culture", note: "Top floor down. Balcony views of the High Line — great for photos.", cost: 2500 },
    { id: "e-nyc-02", time: "13:30", title: "Lunch at Los Tacos No. 1", duration: "1h", category: "food", note: "Chelsea Market. Get the adobada on corn. Eat standing.", cost: 1350 },
    { id: "e-nyc-03", time: "18:00", title: "Sunset at the Brooklyn Bridge park", duration: "2h", category: "view", note: "Walk Brooklyn side. Pizza at Juliana's after.", cost: 2300 },
  ],
  lisbon: [
    { id: "e-lis-01", time: "09:00", title: "Tram 28 + Alfama wander", duration: "2h", category: "culture", note: "Board at Martim Moniz. Sit on the right for the best views.", cost: 400 },
    { id: "e-lis-02", time: "12:30", title: "Time Out Market lunch", duration: "1h 30m", category: "food", note: "One dish from each of the top-rated stalls. Split a bacalhau croquette.", cost: 2300 },
    { id: "e-lis-03", time: "19:00", title: "Fado evening · Alfama", duration: "2h 30m", category: "culture", note: "Try Mesa de Frades. Reservation mandatory. No talking during the songs.", cost: 5400 },
  ],
};

export const STATIC_LOCAL_PICKS: Record<string, { cat: string; title: string; blurb: string }[]> = {
  paris: [
    { cat: "café", title: "Ten Belles, 10e", blurb: "Flat white done right. Small, gets rammed at 11." },
    { cat: "food", title: "L'As du Fallafel, Marais", blurb: "Takeaway falafel. Queue is part of the ritual. Cash is fastest." },
    { cat: "walk", title: "Coulée verte René-Dumont", blurb: "Elevated railway turned linear park. Less crowded than you'd expect." },
  ],
  london: [
    { cat: "pub", title: "The Pride of Spitalfields", blurb: "Back-street East End boozer. Fire on in winter, proper pints." },
    { cat: "café", title: "Monmouth Coffee, Borough", blurb: "The espresso that changed London. Get there before 11." },
    { cat: "walk", title: "Hampstead Heath", blurb: "Parliament Hill at golden hour. Kite-weather most days." },
  ],
  tokyo: [
    { cat: "bar", title: "Bar Benfiddich, Nishi-Shinjuku", blurb: "Herbal cocktails, brewed-in-house spirits. Sit at the counter." },
    { cat: "ramen", title: "Afuri, Ebisu", blurb: "Yuzu-shio ramen. Bright, clean, addictive. Ticket machine at the entrance." },
  ],
  bali: [
    { cat: "café", title: "Crate, Canggu", blurb: "Warehouse space, dragon-fruit bowls, free wifi. Peak digital-nomad." },
    { cat: "sunset", title: "Tanah Lot at low tide", blurb: "Walk to the temple rock. Skip the main tourist area — climb the cliff south." },
  ],
  "new york": [
    { cat: "bagel", title: "Ess-a-Bagel, Midtown East", blurb: "Pound-and-a-half of bagel and cream cheese. Don't ask for it toasted." },
    { cat: "walk", title: "High Line, south to north", blurb: "Start at Gansevoort, exit at the Vessel. 30 min if you don't dawdle." },
  ],
  lisbon: [
    { cat: "pastry", title: "Manteigaria, Chiado", blurb: "Pastel de nata warm out of the oven. Dust with cinnamon. Eat standing." },
    { cat: "viewpoint", title: "Miradouro da Graça", blurb: "Sunset wine under the pines. Quieter than Senhora do Monte." },
  ],
};

// ──────────────────────────────────────────────────────────
// Disruptions — generic, worldwide examples
// ──────────────────────────────────────────────────────────

export const DISRUPTIONS: Disruption[] = [
  {
    id: "d-01",
    severity: "warning",
    title: "Flight BA307 delayed 45 min",
    detail: "Late inbound aircraft. Revised departure 09:25 LHR.",
    resolution: {
      label: "Auto-shift Day 1 morning slot",
      outcome: "Musée d'Orsay moved to Day 2 open. Extra 40 min padded for hotel check-in.",
    },
  },
  {
    id: "d-02",
    severity: "info",
    title: "Rain forecast · Le Marais 17:00",
    detail: "6mm over 90 min. Outdoor walk suggested earlier or indoor alt.",
    resolution: {
      label: "Swap canal walk with Musée Cognacq-Jay",
      outcome: "Free entry, 4 min from hotel. Covered passage, 18th-c art.",
    },
  },
  {
    id: "d-03",
    severity: "critical",
    title: "Hotel overbooked — Hôtel Fabric",
    detail: "Property confirmed only 1 room available for 2 nights.",
    resolution: {
      label: "Rebook at Hôtel Providence (same band, same area)",
      outcome: "₹3,150 refunded. New stay 500m from original. Confirmation #TVL-4821.",
    },
  },
];

// ──────────────────────────────────────────────────────────
// IRCTC — station map + sample train inventory.
// Trains only run within India, so we keep a small but real station table.
// Real IRCTC inventory comes from /api/trains when an IRCTC partner key is set.
// ──────────────────────────────────────────────────────────

interface IrctcStation {
  code: string;
  name: string;
}

export const IRCTC_STATIONS: Record<string, IrctcStation> = {
  delhi: { code: "NDLS", name: "New Delhi" },
  "new delhi": { code: "NDLS", name: "New Delhi" },
  mumbai: { code: "CSMT", name: "Mumbai CST" },
  bombay: { code: "CSMT", name: "Mumbai CST" },
  bangalore: { code: "SBC", name: "KSR Bengaluru" },
  bengaluru: { code: "SBC", name: "KSR Bengaluru" },
  chennai: { code: "MAS", name: "Chennai Central" },
  kolkata: { code: "HWH", name: "Howrah Jn" },
  hyderabad: { code: "HYB", name: "Hyderabad Decan" },
  pune: { code: "PUNE", name: "Pune Jn" },
  ahmedabad: { code: "ADI", name: "Ahmedabad Jn" },
  jaipur: { code: "JP", name: "Jaipur Jn" },
  agra: { code: "AGC", name: "Agra Cantt" },
  varanasi: { code: "BSB", name: "Varanasi Jn" },
  goa: { code: "MAO", name: "Madgaon Jn" },
  lucknow: { code: "LKO", name: "Lucknow NR" },
  kochi: { code: "ERS", name: "Ernakulam Jn" },
  guwahati: { code: "GHY", name: "Guwahati" },
  amritsar: { code: "ASR", name: "Amritsar Jn" },
  udaipur: { code: "UDZ", name: "Udaipur City" },
  rishikesh: { code: "YNRK", name: "Yog Nagari Rishikesh" },
  shimla: { code: "SML", name: "Shimla" },
  manali: { code: "CDG", name: "Chandigarh Jn (rail-head)" },
  darjeeling: { code: "NJP", name: "New Jalpaiguri (rail-head)" },
  gangtok: { code: "NJP", name: "New Jalpaiguri (rail-head)" },
};

export function getIrctcStation(slug: string): IrctcStation | null {
  const key = slug.toLowerCase().trim();
  return IRCTC_STATIONS[key] || null;
}

export const TRAINS: Record<string, Train[]> = {
  "delhi-mumbai": [
    {
      id: "12952",
      number: "12952",
      name: "Mumbai Rajdhani",
      depart: "16:25",
      arrive: "08:35+1",
      duration: "16h 10m",
      fromStation: "New Delhi",
      fromCode: "NDLS",
      toStation: "Mumbai Central",
      toCode: "MMCT",
      daysOfRun: "Daily",
      fares: [
        { cls: "1A", label: "AC First Class", price: 6450, currency: "INR", available: 4 },
        { cls: "2A", label: "AC 2-Tier", price: 3815, currency: "INR", available: 18 },
        { cls: "3A", label: "AC 3-Tier", price: 2715, currency: "INR", available: 47 },
      ],
      provider: "mock",
    },
    {
      id: "22210",
      number: "22210",
      name: "NDLS-MMCT Tejas Rajdhani",
      depart: "20:00",
      arrive: "11:15+1",
      duration: "15h 15m",
      fromStation: "New Delhi",
      fromCode: "NDLS",
      toStation: "Mumbai Central",
      toCode: "MMCT",
      daysOfRun: "Mon, Wed, Fri",
      fares: [
        { cls: "1A", label: "AC First Class", price: 6920, currency: "INR", available: 2 },
        { cls: "2A", label: "AC 2-Tier", price: 4080, currency: "INR", available: 12 },
        { cls: "3A", label: "AC 3-Tier", price: 2895, currency: "INR", available: 36 },
      ],
      provider: "mock",
    },
  ],
  "delhi-jaipur": [
    {
      id: "12015",
      number: "12015",
      name: "Ajmer Shatabdi",
      depart: "06:05",
      arrive: "10:30",
      duration: "4h 25m",
      fromStation: "New Delhi",
      fromCode: "NDLS",
      toStation: "Jaipur Jn",
      toCode: "JP",
      daysOfRun: "Daily except Sun",
      fares: [
        { cls: "CC", label: "Chair Car", price: 765, currency: "INR", available: 84 },
        { cls: "EC", label: "Executive Chair", price: 1525, currency: "INR", available: 18 },
      ],
      provider: "mock",
    },
    {
      id: "22439",
      number: "22439",
      name: "Vande Bharat Express",
      depart: "06:50",
      arrive: "10:35",
      duration: "3h 45m",
      fromStation: "New Delhi",
      fromCode: "NDLS",
      toStation: "Jaipur Jn",
      toCode: "JP",
      daysOfRun: "Daily except Wed",
      fares: [
        { cls: "CC", label: "Chair Car", price: 1290, currency: "INR", available: 102 },
        { cls: "EC", label: "Executive Chair", price: 2380, currency: "INR", available: 24 },
      ],
      provider: "mock",
    },
  ],
  "delhi-agra": [
    {
      id: "12050",
      number: "12050",
      name: "Gatimaan Express",
      depart: "08:10",
      arrive: "09:50",
      duration: "1h 40m",
      fromStation: "Hazrat Nizamuddin",
      fromCode: "NZM",
      toStation: "Agra Cantt",
      toCode: "AGC",
      daysOfRun: "Daily except Fri",
      fares: [
        { cls: "CC", label: "Chair Car", price: 745, currency: "INR", available: 96 },
        { cls: "EC", label: "Executive Chair", price: 1505, currency: "INR", available: 22 },
      ],
      provider: "mock",
    },
  ],
  "mumbai-goa": [
    {
      id: "10103",
      number: "10103",
      name: "Mandovi Express",
      depart: "07:10",
      arrive: "19:35",
      duration: "12h 25m",
      fromStation: "Mumbai CSMT",
      fromCode: "CSMT",
      toStation: "Madgaon Jn",
      toCode: "MAO",
      daysOfRun: "Daily",
      fares: [
        { cls: "1A", label: "AC First Class", price: 3415, currency: "INR", available: 6 },
        { cls: "2A", label: "AC 2-Tier", price: 2010, currency: "INR", available: 20 },
        { cls: "3A", label: "AC 3-Tier", price: 1395, currency: "INR", available: 58 },
        { cls: "SL", label: "Sleeper", price: 530, currency: "INR", available: 142 },
      ],
      provider: "mock",
    },
    {
      id: "22120",
      number: "22120",
      name: "Tejas Express",
      depart: "05:00",
      arrive: "13:25",
      duration: "8h 25m",
      fromStation: "Mumbai CSMT",
      fromCode: "CSMT",
      toStation: "Madgaon Jn",
      toCode: "MAO",
      daysOfRun: "Daily except Tue",
      fares: [
        { cls: "CC", label: "Chair Car", price: 1485, currency: "INR", available: 84 },
        { cls: "EC", label: "Executive Chair", price: 2895, currency: "INR", available: 22 },
      ],
      provider: "mock",
    },
  ],
  "delhi-rishikesh": [
    {
      id: "22687",
      number: "22687",
      name: "Yog Nagari Vande Bharat",
      depart: "05:50",
      arrive: "10:35",
      duration: "4h 45m",
      fromStation: "New Delhi",
      fromCode: "NDLS",
      toStation: "Yog Nagari Rishikesh",
      toCode: "YNRK",
      daysOfRun: "Daily except Tue",
      fares: [
        { cls: "CC", label: "Chair Car", price: 1340, currency: "INR", available: 98 },
        { cls: "EC", label: "Executive Chair", price: 2495, currency: "INR", available: 26 },
      ],
      provider: "mock",
    },
  ],
};

/** Plausible synthesized trains for unknown Indian routes. */
export function synthTrains(originSlug: string, destSlug: string): Train[] {
  const from = getIrctcStation(originSlug);
  const to = getIrctcStation(destSlug);
  if (!from || !to) return [];
  const baseSleeper = 380 + Math.floor(Math.random() * 320);
  const base3a = baseSleeper * 2.4;
  const base2a = baseSleeper * 3.6;
  return [
    {
      id: `S-${from.code}-${to.code}-1`,
      number: "12000",
      name: `${from.name.split(" ")[0]}-${to.name.split(" ")[0]} Express`,
      depart: "21:30",
      arrive: "08:45+1",
      duration: "11h 15m",
      fromStation: from.name,
      fromCode: from.code,
      toStation: to.name,
      toCode: to.code,
      daysOfRun: "Daily",
      fares: [
        { cls: "1A", label: "AC First Class", price: Math.round(base2a * 1.6 / 50) * 50, currency: "INR", available: 4 },
        { cls: "2A", label: "AC 2-Tier", price: Math.round(base2a / 50) * 50, currency: "INR", available: 22 },
        { cls: "3A", label: "AC 3-Tier", price: Math.round(base3a / 50) * 50, currency: "INR", available: 60 },
        { cls: "SL", label: "Sleeper", price: Math.round(baseSleeper / 10) * 10, currency: "INR", available: 180 },
      ],
      provider: "mock",
    },
    {
      id: `S-${from.code}-${to.code}-2`,
      number: "22500",
      name: `${from.name.split(" ")[0]} Vande Bharat`,
      depart: "06:00",
      arrive: "13:30",
      duration: "7h 30m",
      fromStation: from.name,
      fromCode: from.code,
      toStation: to.name,
      toCode: to.code,
      daysOfRun: "Daily except Wed",
      fares: [
        { cls: "CC", label: "Chair Car", price: Math.round(base3a * 0.7 / 50) * 50, currency: "INR", available: 84 },
        { cls: "EC", label: "Executive Chair", price: Math.round(base2a * 0.85 / 50) * 50, currency: "INR", available: 22 },
      ],
      provider: "mock",
    },
  ];
}

// ──────────────────────────────────────────────────────────
// Default intent — Indian context, INR-first
// ──────────────────────────────────────────────────────────

export const DEFAULT_INTENT = {
  origin: "delhi" as const,
  destination: "jaipur" as const,
  days: 3,
  party: "couple" as const,
  budget: "mid" as const,
  transport: "flight" as const,
};
