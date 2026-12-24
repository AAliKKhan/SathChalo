# SathChalo

> Ride together, earn together.

SathChalo is a route-based carpooling web app for Karachi. Drivers share the empty seats on their daily commute, and passengers book a seat with home pickup and a destination drop-off near the driver's route. Verified drivers and insured rides are the trust layer over local transport and ride-hailing apps.

Built for the SMIT BootCamp 8-hour hackathon. Runs fully in the browser for the demo: no database, no server, no login provider, no real payments.

## Status

All four planned features are built and merged through pull requests:

- **01 Accounts** — role-based sign-in with mock OTP `1234`, seeded demo data, reset.
- **02 Driver registration** — masked CNIC only, license/plate normalization, vehicle 2–6 seats, pending → verified flow.
- **03 Rides** — verified drivers publish daily, weekdays or one-off rides with seats, time, fare (PKR 50–5000), radii (3–10 km), AC and women-only flags.
- **04 Search and book** — live route search with date/town/seat/AC/women-only filters, SVG Karachi map with radius circles, live fare quote and radius check, online (demo) or cash booking, cancellation with demo refund, passenger bookings list, driver bookings and earnings.

Specs, plans and task checklists live in `specs/`; the rules contract is in `AGENTS.md` section 10.

Live demo (Vercel): https://sathchalo-delta.vercel.app

A post-deploy browser pass fixed three demo issues on `change/01-seed-timestamps-map-labels`: seed timestamps now sit the evening before the demo day so newest-first lists stay right early in the morning, map labels are no longer duplicated or overlapping, and cancelled bookings show clear refund / not-earned wording.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest rules tests (269)
npx tsc --noEmit # type check
npm run build    # production build
```

## Demo walkthrough

1. Open `/login` and use a demo button or type a phone + OTP `1234`.
2. **Passenger (Sara Khan):** open `/search` (defaults to Gulshan-e-Iqbal → Korangi, today), open ride `r-1`, check the map and radius lines, book seats online (demo) or cash, see the receipt. Manage or cancel on `/bookings`.
3. **Driver (Ahmed Raza):** `/driver/dashboard` shows verified badges, rides, bookings, earnings and vehicle. `/driver/rides/new` publishes another ride.
4. **New driver:** sign in on the Driver tab with a new phone and name, register CNIC `42101-1234567-1` (stored masked only), license, plate and vehicle, then complete demo verification.
5. **Fatima Noor** has a women-only AC ride North Nazimabad → Clifton (`r-2`).

Default seeded rides are for today (`r-1` daily, `r-2` daily); ride `r-1` already has one cash booking `b-1` from Sara.

## Demo accounts (made up)

| Role | Name | Phone | Notes |
|---|---|---|---|
| Driver | Ahmed Raza | 0300-1234567 | Verified, Toyota Corolla, 6 seats, Gulshan-e-Iqbal → Korangi |
| Driver | Fatima Noor | 0301-9876543 | Verified, Suzuki Cultus, 6 seats, North Nazimabad → Clifton (women-only, AC) |
| Passenger | Sara Khan | 0300-7654321 | Has one cash booking on Ahmed's ride |

Mock OTP: `1234` (shown on screen). Demo buttons on the sign-in page sign in these accounts without typing the OTP.

## Rules at a glance

| Rule | Where |
|---|---|
| Phone `03` + 9 digits, OTP `1234`, separate accounts per role | `lib/sathchalo.ts` `normalizePhone`, `isOtpValid`, `login` |
| CNIC masked `42101-*******-1`; raw CNIC never stored | `maskCnic`, `registerDriver` |
| License 5–20 chars `A-Z0-9-`; plate 4–10 with a letter and digit, unique | `normalizeLicense`, `normalizePlate`, `registerDriver` |
| Vehicle 2–6 seats; driver must be verified to publish | `registerDriver`, `verifyDriver`, `canPublishRides` |
| Ride seats 1–6 (≤ car), fare PKR 50–5000, radii 3–10 km, time 00:00–23:59 | `publishRide` |
| Date valid ISO and not in the past; schedule daily / weekdays / one-off | `isValidDateISO`, `weekdayOf`, `matchesDate`, `publishRide` |
| Distance = straight-line km between town coordinates; radius boundary allowed | `distanceKm`, `radiusCheck` |
| 10% platform fee on subtotal, rounded halves up; driver earns subtotal | `quoteFare` |
| Book only active rides fitting date, seats and radius; fills to `full` | `bookRide`, `searchRides` |
| Cancel only your own confirmed booking; online gets demo full refund, cash none | `cancelBooking` |
| Lists newest first (id desc on ties); earnings count confirmed bookings only | `bookingsForPassenger`, `bookingsForDriver`, `driverEarnings` |

## Project layout

- `app/` — pages (`/`, `/login`, `/search`, `/rides/[id]`, `/bookings`, `/driver/register`, `/driver/rides/new`, `/driver/dashboard`)
- `components/` — Navbar, RideCard, RouteMap, RoleGate guard, inline SVG icons
- `lib/sathchalo.ts` — all business rules and types (pure, no browser access)
- `lib/areas.ts` — 20 Karachi towns with km coordinates
- `lib/format.ts` — PKR and date display helpers
- `lib/store.ts` — the only `localStorage` access, state hook and actions
- `tests/` — 269 Vitest tests named with spec acceptance IDs
- `specs/` — one folder per feature: `spec.md`, `plan.md`, `tasks.md`

## Demo honesty

All names, CNICs, plates and phones are made up. Verification, OTP, online payments, refunds and the PKR 500,000 insurance cover are demo simulations shown as labels; no real money moves and no real policy exists. Cash is paid directly to the driver. Everything is stored in this browser's `localStorage` and can be reset from the sign-in page.
