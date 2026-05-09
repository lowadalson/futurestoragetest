# future-aistorage

AI-managed storage platform for Singapore + Malaysia. B2C consumer app, B2B operations dashboard, and EV-driver PWA — all sharing one backend.

## What's inside

```
apps/
  api/              Fastify + TypeORM + SQLite + Socket.IO
  web-consumer/     MUI consumer app (AI avatar, item measure, booking, live tracking)
  web-business/     MUI ops dashboard (live driver map, bookings table)
  web-driver/       Mobile-first PWA (sign in, accept jobs, GPS ping, status)
packages/
  shared/           Status FSM, DTOs (zod), SG/MY geofence, pricing constants
  pricing/          Quote, reconcile (credit-back variance), packaging recommender
  logistics-adapter Simulator | DriverPwa | Grab adapters (env-selectable)
  ai-avatar/        Zero-cost AI concierge (SVG humanoid + Web Speech API + scripted dialog)
  ai-measure/       Zero-cost AI-assisted measurement (photo + reference object)
```

## Prerequisites

- Node 20+
- pnpm 9+

## Run it

```bash
pnpm install
pnpm --filter @future-aistorage/api run demo:seed   # creates demo accounts + facilities
pnpm dev                                             # runs api + 3 web apps in parallel
```

Open:
- Consumer app:   http://localhost:5173
- Business app:   http://localhost:5174
- Driver PWA:     http://localhost:5175
- API health:     http://localhost:4000/health

Demo accounts (passwordless OTP — code is logged to the API console):
- `consumer@demo.local`
- `business@demo.local`
- `driver@demo.local`

## End-to-end demo

1. Start `pnpm dev` and seed.
2. Open the consumer app, sign in as `consumer@demo.local`.
3. Click **Store something now**. Aria (the AI avatar) explains what to do.
4. Take a photo of any item with a credit card or A4 paper next to it. Drag a box around the item, then around the card. The AI estimates the dimensions.
5. Get a quote, confirm, and watch the EV driver move on the live map.
6. Open the business dashboard in another tab to see the same driver pin moving.

Or auto-trigger a booking:
```bash
pnpm --filter @future-aistorage/api run demo:trigger
```

## Architecture

```
[ Consumer Web ]  [ Business Web ]  [ Driver PWA ]
        \              |                 /
         \             |                /
          ----->  Fastify API <--------
                       |
            +----------+----------+
            |                     |
        TypeORM (SQLite)     Socket.IO rooms
            |                     |
        Entities + FSM       booking:{id} / business:{id} / admin
                       |
            Logistics Adapter
              (simulator | driver_pwa | grab)
                       |
                  OSRM routing
```

## Pricing model

- **Cheapest-price commitment**: the user is quoted today's lowest price.
- **Variance band**: actual cost varies +10..+20% behind the scenes (slot consolidation, route, utilisation).
- **No up-charge**: the platform absorbs any over-run, the consumer never pays more than the quote.
- **Credit-back**: if actual < quoted, the saving is issued as credits valid for 6 months — automatically applied to retrieval/redelivery or future bookings.
- **Packaging recommender**: cheapest packaging that physically fits all items and supports total weight.

Tweak constants in [`packages/shared/src/pricing-constants.ts`](packages/shared/src/pricing-constants.ts).

## Logistics modes (env-selectable)

```
LOGISTICS_MODE=simulator   # default — fakes EV driver via OSRM-routed pin
LOGISTICS_MODE=driver_pwa  # use the driver PWA, GPS pings come from the device
LOGISTICS_MODE=grab        # stubbed; wire Grab Express partner API in packages/logistics-adapter
```

## Switching the dev DB to Postgres + PostGIS

This MVP uses SQLite (`better-sqlite3`) so it runs anywhere with no Docker. To switch:

1. Install Postgres + PostGIS (Docker file at `docker-compose.yml`).
2. In `apps/api/src/db.ts`, change `type: 'better-sqlite3'` to `type: 'postgres'` and pass `url: env.databaseUrl`.
3. Migrate `lat`/`lng` columns to a single `geometry(Point, 4326)` column on `StorageFacility`, `Booking.pickup`, `Job.origin`/`destination`/`current`.
4. Replace the in-JS geofence (`packages/shared/src/geo`) with `ST_Contains` queries in the relevant repositories.

## Out of scope (next milestones)

- Real Stripe / HitPay / iPay88 payments
- Real Grab Express partner API integration
- Native mobile wrappers (Capacitor or React Native)
- Multilingual UI (English-only placeholders today)
- Push notifications (FCM/APNs)
- Production OTP delivery (currently logged to console; wire SES/Resend)
- Production-grade auth hardening (refresh tokens, rate limiting)
- Storage slot bin-packing optimiser (currently uses a heuristic factor)
