# Bagwala: pooled luggage moves across Mumbai

Moving bags around Mumbai is painful: a full cab is expensive, and the local train or bus won't take your suitcases. **Bagwala** lets you book a doorstep luggage pickup. Your bags ride a shared van route (courier-style pooling) to the drop address, usually for about half the cab fare.

Personas:
- **Customer**: books moves, pays (mock), tracks them, and can cancel before pickup.
- **Partner (driver)**: sees open paid jobs, accepts one, advances its status, and sees earnings (70% share).

```
luggage-move/
  backend/  Express + TypeScript + Prisma + Postgres (Neon) + zod + JWT + bcryptjs → http://localhost:4001
  web/      Next.js 16 (App Router) + TypeScript + Tailwind v4             → http://localhost:3001
  app/      Expo SDK 58 + expo-router + TypeScript (iOS / Android / web)
```

Live deployment (Vercel):
- Web: https://bagwala-web.vercel.app
- API: https://bagwala-api.vercel.app/api (e.g. `/api/health`)

## 1. Backend (port 4001)

The database is **Postgres on Neon**. Prisma uses `DATABASE_URL` (pooled connection, `pgbouncer=true`) at runtime and `DIRECT_URL` (direct connection) for `prisma db push`. Use a separate `schema=` for local development (e.g. `schema=bagwala_dev`) so local runs never touch production data.

```bash
cd backend
npm install
cp .env.example .env        # PORT, DATABASE_URL + DIRECT_URL (Neon Postgres), JWT_SECRET
npm run setup               # prisma db push + seed (re-run `npm run seed` to reset demo data; dev schema only!)
npm run dev                 # tsx watch → http://localhost:4001/api/health
npm run typecheck           # tsc --noEmit
```

### Deploying to Vercel

`backend/` and `web/` are each linked to a Vercel project (`.vercel/`). From inside the folder:

```bash
vercel deploy --prod --yes
```

- Backend (project `bagwala-api`): Express app exported from `src/index.ts` (`vercel.json` uses the `express` framework preset; `npm run build` runs `prisma generate`). Set `DATABASE_URL`, `DIRECT_URL` and `JWT_SECRET` in the Vercel project's environment variables (production uses its own Postgres schema). Never run `npm run seed` against production; it wipes the data.
- Web (project `bagwala-web`): set `NEXT_PUBLIC_API_URL=https://bagwala-api.vercel.app/api`.
- App: set `EXPO_PUBLIC_API_URL=https://bagwala-api.vercel.app/api` in `app/.env` to use the live API.

Demo accounts (password `password123`):

| Email | Role |
|---|---|
| customer@demo.com | customer (has delivered, in-transit, and requested moves) |
| aman@demo.com | customer |
| partner@demo.com | partner (has delivered jobs + 1 in transit) |
| partner2@demo.com | partner |

Demo tracking codes: `BW-DEMO01` (delivered), `BW-DEMO02` (in transit), `BW-DEMO03`–`05` (open jobs).

### API (all under `/api`)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | none | Health check |
| POST | `/auth/signup` | none | `{name,email,password,phone?,role: customer\|partner}` → `{token,user}` |
| POST | `/auth/login` | none | `{email,password}` → `{token,user}` |
| GET | `/auth/me` | any | Current user |
| GET | `/areas` | none | Seeded Mumbai areas (with coordinates) |
| GET | `/config` | none | Areas, bag sizes, time slots, rates |
| POST | `/estimate` | none | `{pickupArea,dropArea,bagCount,bagSize}` → price, cab fare, savings |
| POST | `/bookings` | customer | Create booking (status `requested`, payment `pending`; `pickupDate` must be a real date, today or later in IST) |
| GET | `/bookings` | customer | My bookings |
| GET | `/bookings/:id` | owner / assigned partner | Booking detail + events timeline (partners may also preview paid, open jobs, without the customer's phone) |
| POST | `/bookings/:id/pay` | customer | **MOCK** payment `{method: upi\|card\|cash}` |
| POST | `/bookings/:id/cancel` | customer | Cancel if `requested`/`assigned` (mock refund if paid) |
| GET | `/partner/jobs/open` | partner | Paid, unassigned, `requested` jobs (customer phone hidden until accepted) |
| GET | `/partner/jobs/mine` | partner | Jobs assigned to me |
| POST | `/partner/jobs/:id/accept` | partner | Atomic claim → `assigned` (409 if already taken) |
| POST | `/partner/jobs/:id/advance` | partner | `assigned → picked_up → in_transit → delivered` |
| GET | `/partner/earnings` | partner | Totals, today (IST), in-progress, recent deliveries |
| GET | `/track/:code` | none | Public tracking (no personal data except partner first name) |

### Pricing model (`backend/src/pricing.ts`)
- Distance = haversine between seeded area coordinates × 1.35 road factor (**MOCK**: no maps API).
- Bagwala price = ₹49 base + ₹6/km + per-bag fee (small ₹20 / medium ₹35 / large ₹55).
- Cab estimate = max(₹150, ₹60 + ₹22/km), ×1.35 for bulky loads (large bags or more than 3 bags).
- "You save ₹X" = cab estimate − Bagwala price. Partner earns 70% of the price.

## 2. Web (port 3001)

```bash
cd web
npm install
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:4001/api
npm run dev                 # http://localhost:3001
npm run build               # production build
```

Pages: `/` (landing, quick price check, track box), `/login`, `/signup`, `/book`, `/bookings`, `/bookings/[id]` (pay, timeline, cancel), `/partner` (open/active/done jobs), `/partner/earnings`, `/track`, `/track/[code]` (public). The login page has one-click demo buttons.

## 3. Mobile app (Expo)

```bash
cd app
npm install
cp .env.example .env        # EXPO_PUBLIC_API_URL=http://localhost:4001/api
npx expo start              # press a (Android), i (iOS), w (web), or scan the QR with Expo Go
```

`EXPO_PUBLIC_API_URL` needs to point at a backend the device can reach:
- Web / iOS simulator: `http://localhost:4001/api`
- Android emulator: `http://10.0.2.2:4001/api`
- Physical phone: `http://<your-PC-LAN-IP>:4001/api` (the phone needs to be on the same Wi-Fi network; allow port 4001 through the firewall)

Restart `expo start` after changing `.env`. The JWT is stored with `expo-secure-store` on native and `localStorage` on web.

Screens: welcome, login/signup (with demo buttons), customer moves list, book (area chips, bag size and count, day and slot chips, live estimate), booking detail (mock pay, timeline, cancel), public track, partner job board (open/active/done), and partner earnings.

Checks: `npx tsc --noEmit` and `npx expo export --platform web`.

## Mocks and shortcuts
- **Payments**: `POST /bookings/:id/pay` always succeeds and creates a `MOCKPAY-…` reference. Refunds on cancel are also mocked.
- **Maps**: there are no maps or geocoding. Areas come from a seeded list with coordinates, and street addresses are free text.
- **SMS / push notifications**: none. The web and app poll for status every 10–15 s.
- **Pooling / route optimisation**: not modelled. Each booking is a single job that one partner accepts.
- Partners only see bookings that have been paid. Customers can cancel only before pickup.
- The area, slot and bag-size lists are duplicated in `web/src/lib/constants.ts` and `app/src/lib/constants.ts`, mirroring the backend. Prices always come from the API.
