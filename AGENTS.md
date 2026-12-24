# AGENTS.md: rules for AI in this project

## 1. About the project
SathChalo is a route-based carpooling web app for Karachi. A driver registers himself and his car, sets his daily route (for example Gulshan-e-Iqbal to Korangi), seats, time, fare and pickup/drop radius, and his empty seats appear to passengers who search that route. A passenger books a seat, gets a home pickup and a destination drop-off near the route, and shows the driver the booking. Verified drivers and insured rides are the trust layer. Built for the SMIT BootCamp 8-hour hackathon and shown as a local demo.

## 2. Tech and folders
- Next.js (App Router) with TypeScript and React 19. Styling is plain CSS in `app/globals.css` (no Tailwind, no UI library). Tests with Vitest.
- `app/` pages and UI only. `components/` shared UI (navbar, cards, map, guard hook). `lib/sathchalo.ts` business rules only. `lib/areas.ts` Karachi area table with km coordinates. `lib/format.ts` display formatting only (PKR, dates, times). `lib/store.ts` the only file that touches `localStorage` and React state. `tests/` Vitest test files. `specs/` one folder per feature with spec.md, plan.md, tasks.md.
- Data lives in the browser (`localStorage`), no database, no server, no auth provider. Payments, CNIC/license uploads, insurance and OTP are clearly labelled demos.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Type check: `npx tsc --noEmit` (or `npm run build`)
- Check the build: `npm run build`

## 4. How we work (SDD flow)
- One feature at a time, in this order: create the feature branch from an up-to-date main, write `spec.md`, then `plan.md` and `tasks.md`, then tests (red), then code (green), try by hand, open a pull request, review and merge. Start the next feature only after the previous one is merged.
- A spec says WHAT and WHY (numbered rules R1, R2 ... and acceptance criteria R1-a, R1-b ... written as Given / When / Then with real numbers, including exactly at, just below and just above each limit). A plan says HOW (files, data shape, function contract, screens, test plan, risks). Tasks are steps of 30 minutes or less, each with a "Done when" check.
- Copy `specs/_templates/*.md` into the feature folder. Keep the headings. Set the spec Status to Checked after checking it, and to Done when the feature is merged.
- Never guess a rule. Ask the client when the brief does not answer something.
- No feature code before its spec, plan and tasks are committed. Git history must show spec, then plan and tasks, then tests, then code, for every feature.

## 5. Code rules
- Business rules live in `lib/sathchalo.ts` only. No React, no `window`, no `localStorage`, no DOM there. Every rule in a spec has a pure function in that file.
- Keep every function name, input and output exactly as written in section 10. Build the insides only.
- `lib/store.ts` only wires browser storage and calls the rules. Pages and components show data and call `lib/sathchalo.ts` (reads) or store actions (writes).
- Small functions, simple names. Plain CSS classes from `app/globals.css`. Inline SVG icons from `components/icons.tsx`; no image or font downloads.
- Do not add a package, change the stack, or delete a file without asking.
- Refusals return `{ ok: false, error }` and never change state. Success returns `{ ok: true, data, state }` with a new state; the input state is never mutated.

## 6. Testing rules
- Write the tests for every acceptance criterion before the code, then run `npm test`. New tests must fail first; a test that already passes checks nothing.
- One test per acceptance criterion, named with its ID (for example `"R1-a: ..."`), in `tests/<NN-feature>.test.ts`, importing from `@/lib/sathchalo`.
- Run `npm test` after every task. Only tick a task when all its tests are green.
- Test the limits (exactly at, just below, just above) and the refusals (nothing is saved; users, rides, bookings, seats and earnings do not change).
- Never delete a test, add `.skip` or `.only`, or change an expected answer just to make a test pass. If a test is wrong, fix the spec first and say why in the pull request.
- UI checks (redirects, badges, by-hand flows) are listed in each feature's tasks and in the plan's test plan, and are checked by hand in the browser before the pull request.

## 7. Git rules
- Never commit straight to main. Each piece of work gets its own branch: `feature/01-accounts`, `feature/02-driver-registration`, `feature/03-rides`, `feature/04-search-book`, `docs/readme`, and later `change/N-...`.
- Start every branch from an up-to-date main: `git switch main`, `git pull`, then `git switch -c <branch>`.
- Commit small and often: separate commits for spec, plan and tasks, tests (failing), and each task, with clear messages like `Task 2: verify pending driver and vehicle`.
- Everything goes into main only through a pull request. Before merging: tests and build are green, every line in "Files changed" is read, and the PR description is filled.
- The git history must show spec, then plan and tasks, then tests, then code, for every feature.

## 8. Safety and data
- Made-up names, CNICs, plates and phone numbers only. Never real people's details.
- Never store or show a full CNIC. Use `maskCnic` (`42101-*******-1`). The raw CNIC is only used to build the mask and is never saved.
- Demo OTP is `1234`, demo payments and refunds are mocked, and the insurance cover (PKR 500,000) is a demo badge, never a real policy.
- Never commit `.env` files or secrets. This app needs no secrets.
- The driver's booking list shows the passenger's name, phone, pickup/drop area, seats, fare and payment method (client decision for the demo).

## 9. A task is done when
- `npm test` passes, `npm run build` passes, hand checks for the task pass, and the task is ticked in `tasks.md`.

## 10. Function names and constants (do not change)

Constants: `STATE_VERSION = 1`; `DEMO_OTP = "1234"`; platform fee 10% of subtotal (rounded to nearest rupee, halves up); vehicle seats 2–6; ride seats 1–6; fare per seat PKR 50–5000; pickup and drop radius 3–10 km inclusive; demo accounts: driver Ahmed Raza `03001234567` (ride r-1), driver Fatima Noor `03019876543` (ride r-2), passenger Sara Khan `03007654321`.

`lib/areas.ts` (data only)
- `Area { id, name, x, y }` (x, y in km), `AREAS: Area[]` (20 Karachi areas), `getArea(areaId): Area | undefined`.

`lib/sathchalo.ts` (types + rules)
- Types: `Role = 'driver' | 'passenger'`; `ScheduleType = 'daily' | 'weekdays' | 'oneoff'`; `Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'`; `WEEKDAYS: Weekday[]`; `PaymentMethod = 'online' | 'cash'`; `User { id, role, name, phone }`; `DriverProfile { id, userId, cnicMasked, licenseNo, status: 'pending' | 'verified', verifiedAt? }`; `Vehicle { id, driverId, make, model, color, plate, seats, verified }`; `Ride { id, driverId, vehicleId, fromAreaId, toAreaId, scheduleType, days, date?, time, seatsTotal, seatsAvailable, farePerSeat, pickupRadiusKm, dropRadiusKm, womenOnly, ac, status: 'active' | 'full', createdAt }`; `Booking { id, rideId, driverId, passengerId, travelDate, pickupAreaId, dropAreaId, seats, fareSubtotal, platformFee, fareTotal, driverEarning, paymentMethod, paymentStatus: 'paid' | 'pay_on_ride', status: 'confirmed' | 'cancelled', refundAmount, refundStatus: 'refunded' | 'none', createdAt }`; `Session { userId, role }`; `AppState { version, users, drivers, vehicles, rides, bookings, session }`; `Result<T> = { ok: true; data: T; state: AppState } | { ok: false; error: string }`; `FareQuote { fareSubtotal, platformFee, fareTotal, driverEarning }`; `RadiusCheck { ok, pickupDistanceKm, dropDistanceKm, pickupOk, dropOk, message }`.
- Feature 01 accounts: `emptyState()`, `createSeedState(today)`, `isOtpValid(code)`, `normalizePhone(input)`, `login(state, { role, phone, name?, otp, now? })`, `logout(state)`, `demoLogin(state, role)`, `userById(state, userId)`.
- Feature 02 driver registration: `maskCnic(cnic)`, `normalizeLicense(value)`, `normalizePlate(value)`, `registerDriver(state, { userId, cnic, licenseNo, vehicle: { make, model, color, plate, seats }, now? })`, `verifyDriver(state, userId, now?)`, `driverForUser(state, userId)`, `vehicleForDriver(state, driverId)`, `canPublishRides(state, userId)`.
- Feature 03 rides: `isValidDateISO(dateISO)`, `weekdayOf(dateISO)`, `matchesDate(ride, dateISO)`, `publishRide(state, { driverId, fromAreaId, toAreaId, scheduleType, days?, date?, time, seatsTotal, farePerSeat, pickupRadiusKm, dropRadiusKm, womenOnly?, ac?, today, now? })`, `rideById(state, rideId)`, `ridesForDriver(state, driverId)`.
- Feature 04 search and booking: `searchRides(state, { date, fromAreaId, toAreaId, seats, acOnly?, womenOnly?, today })`, `distanceKm(a, b)`, `quoteFare(farePerSeat, seats)`, `radiusCheck(ride, pickupAreaId, dropAreaId)`, `bookRide(state, { rideId, passengerId, pickupAreaId, dropAreaId, seats, travelDate, paymentMethod, today, now? })`, `cancelBooking(state, bookingId, byUserId, now?)`, `bookingsForPassenger(state, passengerId)`, `bookingsForDriver(state, driverId)`, `driverEarnings(state, driverId)`.
- Small UI helpers allowed in `lib/sathchalo.ts` (pure, no rules): `todayISO(now?)`, `describeSchedule(ride)`, `nextId(prefix, ids)`.
