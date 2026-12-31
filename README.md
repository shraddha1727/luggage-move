# Bagwala: pooled luggage moves across Mumbai

Doorstep luggage pickup on a shared van route, priced transparently against a cab fare, with a partner job board and public tracking.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

**Live demo:** [bagwala-web.vercel.app](https://bagwala-web.vercel.app) (API: [bagwala-api.vercel.app/api/health](https://bagwala-api.vercel.app/api/health))

## Overview

Moving suitcases across Mumbai is awkward: a full cab is expensive for what is just luggage, and local trains and buses will not take bulky bags. Bagwala lets a customer book a doorstep pickup between two Mumbai areas, pay, and track the bags as they ride a shared van route to the drop address, typically for about half the cab fare.

The platform has two sides. **Customers** get an instant estimate with a cab-fare comparison, book a date and time slot, pay (mock), follow a status timeline and cancel before pickup. **Partners** (drivers) see paid, unassigned jobs, claim one atomically, advance it through pickup, transit and delivery, and see their 70% earnings share. Anyone with a tracking code can follow a move on a public page that exposes no personal data.

## Features

**Customers**
- Live estimate from pickup area, drop area, bag count and bag size, with a price breakdown, cab-fare comparison and "you save" amount
- Book with a street address, a real IST date (today or later) and a two-hour time slot
- Mock payment by UPI, card or cash; booking detail with a full event timeline
- Cancel while the job is `requested` or `assigned`, with a mock refund if already paid
- Public tracking at `/track/[code]` using a `BW-XXXXXX` code

**Partners**
- Job board of paid, unassigned jobs sorted by pickup date and slot; customer phone hidden until accepted
- One-tap accept with a 409 if another partner got there first
- Advance a job `assigned -> picked_up -> in_transit -> delivered`; each step appends a timeline event
- Earnings view: totals, today (IST), in-progress jobs and recent deliveries

Web and mobile both include one-click demo login buttons.

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| API | Express 5 + TypeScript, run with `tsx` | Single Express app exported for Vercel's `express` preset |
| ORM / DB | Prisma 6 + PostgreSQL (Neon) | Transactions for the atomic job claim; pooled and direct URLs for serverless |
| Validation | zod | Shared `estimate` schema extended into the booking schema; date and slot refinements |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` | Stateless, role-aware (`customer` / `partner`) via `requireAuth(role)` |
| Web | Next.js 16 (App Router) + Tailwind CSS 4 | Fast landing, booking and partner pages with file routing |
| Mobile | Expo SDK 58 + expo-router + expo-secure-store | iOS, Android and web from one codebase; native token storage |

## Architecture

```
 +------------------+      +------------------+
 |  Web (Next.js)   |      |  Mobile (Expo)   |
 |  :3001           |      |  expo-router     |
 +--------+---------+      +---------+--------+
          |   JSON over HTTP, Authorization: Bearer <jwt>
          +-----------+-----------+
                      v
           +----------------------+
           |  API (Express 5)     |
           |  :4001  /api/*       |
           |  zod . JWT . Prisma  |
           |  pricing.ts          |
           +----------+-----------+
                      v
           +----------------------+
           |  PostgreSQL (Neon)   |
           +----------------------+
```

```
luggage-move/
  backend/
    prisma/        schema.prisma (User, Booking, BookingEvent)
    src/           index.ts, auth.ts, db.ts, pricing.ts, seed.ts, util.ts
    src/routes/    auth.ts, meta.ts, bookings.ts, partner.ts, track.ts
  web/
    src/app/       /, /login, /signup, /book, /bookings, /bookings/[id], /partner, /partner/earnings, /track, /track/[code]
    src/lib/       api client, constants
  app/
    src/app/       index, login, signup, customer/index, customer/book, customer/booking/[id], partner/index, partner/earnings, track
    src/components/, src/lib/
```

## Key engineering decisions

- **Deterministic pricing model** (`backend/src/pricing.ts`). Distance is the haversine between seeded area coordinates times a 1.35 road factor (4 km for same-area moves). Price = Rs 49 base + Rs 6/km + per-bag fee (small 20, medium 35, large 55). The cab comparison is `max(150, 60 + 22/km)`, multiplied by 1.35 for bulky loads (large bags or more than 3 bags). Savings, savings percentage, an ETA band and the partner's 70% share are all returned from one `estimate()` call, so web, mobile and the booking record always agree.
- **Prices are computed server-side at booking time.** `POST /bookings` re-runs the estimate and stores `distanceKm`, `price`, `cabFare` and `partnerEarning` on the row; clients never submit a price.
- **Atomic job claim** (`backend/src/routes/partner.ts`). Accepting runs `updateMany` with `where: {id, status: "requested", partnerId: null, paymentStatus: "paid"}` inside a transaction and checks `count === 0`. Two partners tapping the same job cannot both win; the loser gets a 409. The timeline event is written in the same transaction.
- **Status flow as data.** `STATUS_FLOW` is a single ordered array; `advance` moves to `STATUS_FLOW[idx + 1]` and rejects anything else, and every transition (including payment and cancellation) appends a `BookingEvent`, which is what the timeline and public tracker render.
- **Least-privilege data exposure.** Partners see paid open jobs but `hideCustomerPhone` strips the phone until they accept; `GET /track/:code` returns only status, events and the partner's first name.
- **IST-aware validation.** `pickupDate` must match `YYYY-MM-DD`, be a real calendar date, and be today or later in India Standard Time; partner "today" earnings are grouped by the IST calendar day rather than server UTC.

## Getting started

Prerequisites: Node.js 20+, npm, a PostgreSQL database (free Neon project; use a dedicated `schema=bagwala_dev` for local work so production data is never touched).

### Backend (port 4001)

```bash
cd backend
npm install
cp .env.example .env     # PORT=4001, DATABASE_URL (pooled) + DIRECT_URL, JWT_SECRET
npm run setup            # prisma db push + seed (re-run `npm run seed` to reset demo data; dev schema only)
npm run dev              # http://localhost:4001/api/health
npm run typecheck        # tsc --noEmit
```

Demo accounts (password `password123`):

| Email | Role | Notes |
|---|---|---|
| `customer@demo.com` | customer | delivered, in-transit and requested moves |
| `aman@demo.com` | customer | |
| `partner@demo.com` | partner | delivered jobs plus one in transit |
| `partner2@demo.com` | partner | |

Demo tracking codes: `BW-DEMO01` (delivered), `BW-DEMO02` (in transit), `BW-DEMO03` to `BW-DEMO05` (open jobs).

### Web (port 3001)

```bash
cd web
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4001/api
npm run dev                  # http://localhost:3001
npm run build                # production build
```

### Mobile (Expo)

```bash
cd app
npm install
cp .env.example .env         # EXPO_PUBLIC_API_URL=http://localhost:4001/api
npx expo start               # press a (Android), i (iOS), w (web), or scan the QR with Expo Go
```

`EXPO_PUBLIC_API_URL` must point at a backend the device can reach: `http://localhost:4001/api` for web or the iOS simulator, `http://10.0.2.2:4001/api` for the Android emulator, and `http://<your-PC-LAN-IP>:4001/api` for a physical phone on the same Wi-Fi (allow port 4001 through the firewall). Restart `expo start` after changing `.env`. The JWT is stored with `expo-secure-store` on native and `localStorage` on web. Checks: `npx tsc --noEmit` and `npx expo export --platform web`.

## API reference

All routes are under `/api` and take `Authorization: Bearer <jwt>` where auth is required.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | none | Health check |
| POST | `/auth/signup` | none | `{name, email, password, phone?, role: customer \| partner}` returns `{token, user}` |
| POST | `/auth/login` | none | `{email, password}` returns `{token, user}` |
| GET | `/auth/me` | any | Current user |
| GET | `/areas` | none | Seeded Mumbai areas with coordinates |
| GET | `/config` | none | Areas, bag sizes, time slots, rates |
| POST | `/estimate` | none | `{pickupArea, dropArea, bagCount, bagSize}` returns price, cab fare, savings |
| POST | `/bookings` | customer | Create booking (`requested`, payment `pending`); `pickupDate` must be a real date, today or later in IST |
| GET | `/bookings` | customer | My bookings |
| GET | `/bookings/:id` | owner or assigned partner | Detail with event timeline; partners may preview paid open jobs without the customer's phone |
| POST | `/bookings/:id/pay` | customer | Mock payment `{method: upi \| card \| cash}` |
| POST | `/bookings/:id/cancel` | customer | Cancel if `requested` or `assigned`; mock refund if paid |
| GET | `/partner/jobs/open` | partner | Paid, unassigned `requested` jobs (phone hidden) |
| GET | `/partner/jobs/mine` | partner | Jobs assigned to me |
| POST | `/partner/jobs/:id/accept` | partner | Atomic claim to `assigned`; 409 if already taken |
| POST | `/partner/jobs/:id/advance` | partner | `assigned -> picked_up -> in_transit -> delivered` |
| GET | `/partner/earnings` | partner | Totals, today (IST), in progress, recent deliveries |
| GET | `/track/:code` | none | Public tracking; no personal data except the partner's first name |

## Screenshots

Screenshots coming soon.

<!-- add images under docs/screenshots and reference them here -->

## Limitations and roadmap

What is mocked or simplified today:

- **Payments**: `POST /bookings/:id/pay` always succeeds and records a `MOCKPAY-...` reference; refunds on cancel are mocked too.
- **Maps**: no maps API or geocoding. Distances come from a seeded area list with coordinates, and street addresses are free text.
- **Notifications**: no SMS or push. Web and mobile poll for status every 10-15 s.
- **Pooling and route optimisation** are not modelled; each booking is a single job that one partner accepts.
- Partners only see bookings that have been paid, and customers can cancel only before pickup.
- The area, slot and bag-size lists are duplicated in `web/src/lib/constants.ts` and `app/src/lib/constants.ts`, mirroring the backend; prices always come from the API.

Next steps:

1. Real payment gateway with webhook-driven `paymentStatus`.
2. Geocoded addresses and a maps-based distance service in place of the haversine estimate.
3. Route pooling: group jobs by slot and corridor into a van run with per-stop sequencing.
4. Push notifications on each status transition instead of client polling.

## Author

Built by [Shraddha](https://github.com/shraddha1727).
