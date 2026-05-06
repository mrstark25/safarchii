# Safarchii — Worldwide AI Travel Agent

An autonomous travel-planning agent for anywhere in the world, powered by Groq (Llama 3.3 70B).
Live flight inventory from **Skyscanner**. Real hotel availability from **Booking.com**. We show
the data inside Safarchii; you only leave the site when you click **Book**, at which point we route
you to the provider's own checkout for that exact offer.

## Stack

- **Next.js 14** (App Router, TypeScript, strict mode)
- **Tailwind CSS** with OKLCH tokens
- **Fraunces + Inter + JetBrains Mono** via `next/font/google`
- **Server-Sent Events** for live thought streaming
- **Groq API** for intent parsing, itinerary generation, local picks, replan
- **Skyscanner** (via RapidAPI `sky-scrapper`) for flights
- **Booking.com** (via RapidAPI `booking-com15`) for stays

## Setup

```bash
cd "AI Travel Agent"
npm install

cp .env.example .env.local
# Fill in:
#   GROQ_API_KEY           (required for AI; otherwise mock)
#   RAPIDAPI_KEY           (required for live flights/hotels; otherwise mock)

npm run dev
# open http://localhost:3000
```

## Live flight + hotel integration (optional but recommended)

### 1 · Get a RapidAPI key

1. Create an account at https://rapidapi.com
2. Subscribe to these two APIs (both have free tiers):
   - **Sky Scrapper** — `https://rapidapi.com/apiheya/api/sky-scrapper`
   - **Booking.com** — `https://rapidapi.com/DataCrawler/api/booking-com15`
3. Copy your single RapidAPI key (one key works for all subscribed APIs)
4. Set `RAPIDAPI_KEY=<your_key>` in `.env.local`

That's it. The next agent run will hit Skyscanner + Booking.com for real inventory. A green
`live · Skyscanner` / `live · Booking` pill appears on real offers; mock offers have no pill.

### 2 · Known limitation — Skyscanner search captcha

The `sky-scrapper` RapidAPI wrapper scrapes Skyscanner's internal APIs. **Airport lookup works
reliably**, but the **full flight-search endpoint** is periodically blocked by Skyscanner's
anti-bot captcha — you'll see `{"status": false, "message": "Something went wrong"}` or
`{"action": "captcha"}` in the upstream response. When that happens:

- Safarchii logs a warning in the dev server console (`[api/flights] Skyscanner wrapper returned 0 offers`)
- We fall back to the curated mock flight inventory
- The **Book button still works** — it constructs a correct `https://www.skyscanner.net/transport/flights/{orig}/{dest}/{YYMMDD}/{YYMMDD}/` URL and lands users on the real Skyscanner search with their dates pre-filled

For production, swap in one of these more reliable providers — all have working deep-links
and no captcha problems:

| Provider | Good for | Notes |
|---|---|---|
| **Kiwi.com Tequila** | Flights with real `deep_link` per offer | Free tier at tequila.kiwi.com/v2 |
| **Amadeus Self-Service** | Flights + hotels, official GDS | Free test env; OAuth2 |
| **Duffel** | Flights with instant ticketing | Free sandbox keys |
| **Skyscanner Travel APIs** | Real Skyscanner partnership | Requires approved partnership |

To swap, add a new `lib/kiwi.ts` (mirroring `lib/skyscanner.ts`) and update `app/api/flights/route.ts`
to try Kiwi first, then Skyscanner, then mock.

### 3 · Switching other wrappers

If you want to try a different wrapper (e.g. a different Booking.com or hotels API), change the
host values in `.env.local`:

```bash
RAPIDAPI_BOOKING_HOST=booking-com18.p.rapidapi.com   # example
```

The parsers in `lib/booking.ts` and `lib/skyscanner.ts` target the most common response shapes and
fall back gracefully if a different wrapper returns a different structure. For full-scale production,
consider applying for the providers' direct partner APIs (Skyscanner Travel APIs, Booking.com Affiliate
Partner Programme) — both give richer data, higher rate limits, and proper affiliate attribution.

## Architecture

```
app/
├── layout.tsx              # fonts + metadata + favicon
├── page.tsx                # home (server component)
├── globals.css             # tailwind tokens
└── api/
    ├── parse/route.ts      # Groq: intent extraction
    ├── itinerary/route.ts  # Groq: day-by-day plan
    ├── local/route.ts      # Groq: food + culture picks
    ├── replan/route.ts     # Groq: disruption resolution
    ├── think/route.ts      # SSE: streaming chain-of-thought
    ├── flights/route.ts    # Skyscanner fan-out (+ mock fallback)
    └── hotels/route.ts     # Booking.com fan-out (+ mock fallback)

components/
├── Topbar.tsx              # nav + Groq-connected pill
├── Hero.tsx                # headline + demo (server)
├── AgentDemo.tsx           # 14.5s autoplay loop (client)
├── TripComposer.tsx        # prompt input (client)
├── AgentRoot.tsx           # mount point for live runs (client)
├── AgentStage.tsx          # the agent — async API fetches (client)
├── FlightOffers.tsx        # ranked flight rows · select only (client)
├── HotelGrid.tsx           # ranked hotel cards · select only (client)
├── ItineraryView.tsx       # day switcher + timeline (client)
├── Disruptions.tsx         # live monitor + AI replan (client)
├── Booking.tsx             # bundled quote + per-offer Book CTAs (client)
├── ThinkFeed.tsx           # SSE stream render (client)
├── LocalPicks.tsx          # food + culture (server)
├── HowItWorks.tsx          # 6-step explainer (server)
├── Safety.tsx              # trust + escape-hatch (server)
└── SampleTrips.tsx         # worldwide trip cards (client)

lib/
├── types.ts                # Flight/Hotel/Intent/Itinerary + bookingUrl fields
├── data.ts                 # curated cities + mock inventory (fallbacks)
├── groq.ts                 # server-only Groq client
├── skyscanner.ts           # server-only Skyscanner client
├── booking.ts              # server-only Booking.com client
└── utils.ts                # parser, ranking, money formatter
```

## Agent loop

1. User types a prompt → `POST /api/parse` → `Intent`
2. In parallel:
   - `POST /api/think` (SSE) → streams real chain-of-thought
   - `POST /api/flights` → Skyscanner (or mock fallback)
   - `POST /api/hotels` → Booking.com (or mock fallback)
3. `POST /api/itinerary` → day-by-day plan informed by the chosen flight's arrival
4. `POST /api/local` → food + culture picks from Groq
5. User browses, selects a flight + hotel in-app
6. User hits **Book** → redirect to the provider's checkout for that exact offer

## No redirects until Book

Per the brand promise: the user never leaves Safarchii until they've actively clicked a Book button.
No "view on provider" teaser links on cards, no sidecar ads. Just the provider's data inside our UI,
a clean Select action, and one Book button per offer at the bottom.

## Deploy to Vercel

```bash
npx vercel
# Set env vars in the Vercel dashboard:
#   GROQ_API_KEY
#   GROQ_MODEL  (optional)
#   RAPIDAPI_KEY
```
