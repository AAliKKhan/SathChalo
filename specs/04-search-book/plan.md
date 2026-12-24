# Plan: Search and book rides

- Spec: specs/04-search-book/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Add the remaining pure rules to `lib/sathchalo.ts`: geometry (`distanceKm`), money (`quoteFare`), radius validation (`radiusCheck`), read-only search (`searchRides`, returns `Ride[]`), and state-changing `bookRide` / `cancelBooking` (validate on the input, clone, mutate the clone). Read-only listings (`bookingsForPassenger`, `bookingsForDriver`, `driverEarnings`) are plain filtered/sorted reads. The store wraps `bookRide` and `cancelBooking` filling `today` and `now`. UI adds three pages: `/search` (open filters + live result cards), `/rides/[id]` (route map, driver trust card, booking form with live quote and radius check, receipt), `/bookings` (guarded passenger list with cancel). The driver dashboard gains an earnings stat and a Bookings section. Formatting goes in `lib/format.ts`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/04-search-book/*` | New | Spec, plan, tasks |
| `lib/sathchalo.ts` | Changed | R30–R38 rules |
| `lib/format.ts` | New | `formatPkr`, `formatDate` display helpers (no rules) |
| `tests/04-search-book.test.ts` | New | One test per acceptance criterion |
| `lib/store.ts` | Changed | `bookRide`, `cancelBooking` actions |
| `components/RouteMap.tsx` | New | SVG Karachi map with route, radii and pickup/drop markers |
| `app/search/page.tsx` | New | Search filters + live ride results (R39) |
| `app/rides/[id]/page.tsx` | New | Ride detail, map, booking form, receipt (R39) |
| `app/bookings/page.tsx` | New | Passenger bookings list + cancel (R40) |
| `app/driver/dashboard/page.tsx` | Changed | Earnings stat + driver Bookings section (R41) |
| `AGENTS.md` | Checked | Section 10 already lists these functions |

## 3. Data
- `FareQuote = { fareSubtotal, platformFee, fareTotal, driverEarning }` (from feature 01).
- `RadiusCheck = { ok, pickupDistanceKm, dropDistanceKm, pickupOk, dropOk, message }` (from feature 01).
- `Booking` from feature 01; new bookings start `status: 'confirmed'`, `refundAmount: 0`, `refundStatus: 'none'`; `paymentStatus` is `'paid'` (online) or `'pay_on_ride'` (cash).
- `driverId` on `Booking` is the ride's driver user id (`"u-1"`), same as seeds.
- Areas come from `lib/areas.ts` (`Area { id, name, x, y }` in km). Distance = `Math.hypot(a.x - b.x, a.y - b.y)`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distanceKm(a, b)` | two `Area` | number (km) | R30 |
| `quoteFare(farePerSeat, seats)` | two numbers | `FareQuote` | R31 |
| `radiusCheck(ride, pickupAreaId, dropAreaId)` | ride + two area ids | `RadiusCheck` | R32 |
| `searchRides(state, { date, fromAreaId, toAreaId, seats, acOnly?, womenOnly?, today })` | state + filters | `Ride[]` | R33 |
| `bookRide(state, { rideId, passengerId, pickupAreaId, dropAreaId, seats, travelDate, paymentMethod, today, now? })` | state + form | `Result<Booking>` | R34 |
| `cancelBooking(state, bookingId, byUserId, now?)` | state + ids | `Result<Booking>` | R35 |
| `bookingsForPassenger(state, passengerId)` | state + user id | `Booking[]` | R36 |
| `bookingsForDriver(state, driverId)` | state + user id | `Booking[]` | R37 |
| `driverEarnings(state, driverId)` | state + user id | number | R38 |

Implementation notes:
- `EPS = 1e-9`; `pickupOk = pickupDistanceKm <= ride.pickupRadiusKm + EPS`.
- `quoteFare`: `fareSubtotal = farePerSeat * seats`, `platformFee = Math.round(fareSubtotal / 10)` (integer subtotals give exact halves-up), `fareTotal = fareSubtotal + platformFee`, `driverEarning = fareSubtotal`.
- `radiusCheck`: look up pickup area, drop area, ride from area and ride to area with `getArea`. If any of the four is missing → distances `Infinity` for missing sides, both flags false, `ok: false`, message `"Choose a valid pickup and drop area."`. Otherwise compute distances, flags, and one of the three exact messages from R32.
- `searchRides`: validate date (`isValidDateISO`, `date >= today`), seats (integer 1–6), towns known and different; then filter rides by `matchesDate`, exact from/to, `status === "active"`, `seatsAvailable >= seats`, `canPublishRides(state, ride.driverId)`, `vehicleForDriver(state, ride.driverId)?.id === ride.vehicleId`, optional `ac` / `womenOnly`; sort by `time` ascending, then numeric id ascending via `idSuffix` (already in `lib/sathchalo.ts`).
- `bookRide`: validate in order: passenger exists with role `passenger` → ride exists → ride status `active` → travelDate valid, `>= today`, `matchesDate` → seats integer ≥ 1 and ≤ `ride.seatsAvailable` → paymentMethod `online`/`cash` → pickup/drop known → `radiusCheck(...).ok`. Then clone, compute `quoteFare`, create booking with `nextId("b", ...)`, push, reduce `ride.seatsAvailable`, set `ride.status = seatsAvailable === 0 ? "full" : "active"`, return.
- `cancelBooking`: booking exists → `booking.passengerId === byUserId` → `booking.status === "confirmed"`; else refuse. Clone, find booking and ride; set `status: "cancelled"`; online → `refundAmount = fareTotal`, `refundStatus = "refunded"`; cash → 0, `"none"`; restore ride seats (`Math.min(seatsTotal, seatsAvailable + booking.seats)`) and `status: "active"` if it was full. Return `{ ok: true, data: cancelledBooking, state: next }`.
- Booking lists: filter, then sort by `createdAt` desc, `idSuffix` desc.
- `driverEarnings`: reduce confirmed bookings of that driver summing `driverEarning`.
- `lib/format.ts`: `formatPkr(n)` → `"PKR 1,200"` (en-US thousands separators); `formatDate(isoDate)` → `"Fri, 25 Dec 2026"` using `weekdayOf` and fixed month names (no timezone drift), returning the input when invalid.

## 5. Screens
- `/search` (open to all):
  - Heading "Find a ride across Karachi", filter card: date input (default today, min today), From select (default Gulshan-e-Iqbal), To select (default Korangi), Seats select 1–6 (default 1), AC only and Women only checkboxes; results recompute live with `searchRides` using `todayISO()`.
  - Result list uses `RideCard` with `driverName` from `userById(ride.driverId)?.name`, `href="/rides/{id}"`.
  - Summary line "X rides found" / empty state "No rides match your search" with hint to change date or route.
- `/rides/[id]` (open to view; booking for passengers only):
  - `useParams()` id, `useAppState()`; unknown ride → empty card with link to `/search`.
  - Header: route line (`town → town`), badges (Active/Full, Women only, AC), verified driver + vehicle card (name, Verified driver + Insured rides badges, make/model/color/plate/seats), fare per seat, schedule via `describeSchedule`, time, seats left.
  - `RouteMap` card: SVG map with all area dots, faint grid, route line from → to, dashed circles for pickup (around from) and drop (around to) radii, highlighted pickup/drop markers when chosen in the form. Legend: route, pickup radius, drop radius, pickup, drop.
  - Booking form (when session user role is passenger): travel date (default today, min today), pickup select, drop select, seats select 1..max(1, seatsAvailable), payment method radios (online "Pay online (demo)" / cash "Pay cash on the ride"), live `radiusCheck` lines (pickup distance + OK/too far, drop distance + OK/too far, message), live `quoteFare` lines (fare × seats, platform fee, total; note "You pay"; mock note), error alert, submit "Confirm booking". On success store the booking result and show a receipt card (booking id, route, travel date, seats, pickup/drop, payment method, payment status, subtotal, fee, total, note that payment/refund/insurance are demos) with links to `/bookings` and `/search`; the form disappears and seats update.
  - If not signed in or driver: card "Sign in as a passenger to book" with Link `/login`; if ride full or date passes no form? Still show form but disabled when `ride.seatsAvailable === 0` with alert "This ride is full."
- `/bookings` (guarded passenger):
  - Heading "My bookings", count, link to `/search`.
  - Each booking card (`.booking-card` / `.booking-row` classes): route from ride (fallback "Ride r-N"), travel date formatted, pickup → drop, seats, payment method + payment status badge, booking status badge, fare breakdown (subtotal, platform fee, total), cancelled online shows "Refunded PKR X (demo)" / cancelled cash "No refund — pay on ride", confirmed has "Cancel booking" button calling `actions.cancelBooking(booking.id, user.id)`; error alert on refusal. Newest first via `bookingsForPassenger`.
  - Empty state with search CTA.
- `/driver/dashboard` (driver, verified): stats become My rides, Active rides, Seats open, Earnings (PKR, from `driverEarnings(state, user.id)`, note "Confirmed bookings only"); "Bookings" section under My rides listing `bookingsForDriver(state, user.id)` with passenger name/phone (`userById(booking.passengerId)`), travel date, seats, pickup → drop town names, fare breakdown (subtotal, platform fee, total, earning), payment method/status, status badge, cancelled rows styled; empty state "No bookings yet".
- `components/RouteMap.tsx`: props `{ ride, pickupAreaId?, dropAreaId? }`; viewBox `0 0 400 360`, km → px `px = 20 + x * 10`, `py = 20 + y * 10`; grid lines every 5 km; route line; two translucent circles (radius km × 10); labels for from/to and selected pickup/drop; uses inline SVG only.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `"R30-a: same area has zero distance"` | R30-a | `tests/04-search-book.test.ts` |
| `"R30-b: saddar to clifton is 5 km"` | R30-b | `tests/04-search-book.test.ts` |
| `"R30-c: nipa to gulshan is about 3.606 km"` | R30-c | `tests/04-search-book.test.ts` |
| `"R30-d: distance is symmetric"` | R30-d | `tests/04-search-book.test.ts` |
| `"R30-e: nazimabad to gulberg is about 2.236 km"` | R30-e | `tests/04-search-book.test.ts` |
| `"R31-a: 180 for 1 seat adds 18 fee"` | R31-a | `tests/04-search-book.test.ts` |
| `"R31-b: 180 for 2 seats is 360 plus 36 fee"` | R31-b | `tests/04-search-book.test.ts` |
| `"R31-c: 55 subtotal rounds 5.5 fee up to 6"` | R31-c | `tests/04-search-book.test.ts` |
| `"R31-d: 54 subtotal rounds 5.4 fee down to 5"` | R31-d | `tests/04-search-book.test.ts` |
| `"R31-e: 51 subtotal fee is 5"` | R31-e | `tests/04-search-book.test.ts` |
| `"R31-f: 65 subtotal rounds 6.5 fee up to 7"` | R31-f | `tests/04-search-book.test.ts` |
| `"R31-g: 5000 for 6 seats is 30000 plus 3000 fee"` | R31-g | `tests/04-search-book.test.ts` |
| `"R31-h: 50 subtotal fee is 5"` | R31-h | `tests/04-search-book.test.ts` |
| `"R31-i: 45 subtotal rounds 4.5 fee up to 5"` | R31-i | `tests/04-search-book.test.ts` |
| `"R32-a: nipa pickup and korangi drop within r-1 radius"` | R32-a | `tests/04-search-book.test.ts` |
| `"R32-b: bahadurabad pickup outside r-1 radius"` | R32-b | `tests/04-search-book.test.ts` |
| `"R32-c: saddar drop outside r-1 radius"` | R32-c | `tests/04-search-book.test.ts` |
| `"R32-d: both pickup and drop outside r-1 radius"` | R32-d | `tests/04-search-book.test.ts` |
| `"R32-e: pickup exactly 5 km is allowed"` | R32-e | `tests/04-search-book.test.ts` |
| `"R32-f: pickup just below 5 km is allowed"` | R32-f | `tests/04-search-book.test.ts` |
| `"R32-g: pickup just above 5 km is refused"` | R32-g | `tests/04-search-book.test.ts` |
| `"R32-h: drop exactly 5 km is allowed"` | R32-h | `tests/04-search-book.test.ts` |
| `"R32-i: drop just above 5 km is refused"` | R32-i | `tests/04-search-book.test.ts` |
| `"R32-j: unknown pickup area is refused"` | R32-j | `tests/04-search-book.test.ts` |
| `"R32-k: unknown drop area is refused"` | R32-k | `tests/04-search-book.test.ts` |
| `"R32-l: wider ride radii allow farther pickup and drop"` | R32-l | `tests/04-search-book.test.ts` |
| `"R32-m: radiusCheck does not mutate the ride"` | R32-m | `tests/04-search-book.test.ts` |
| `"R33-a: seeded search finds r-1 for today"` | R33-a | `tests/04-search-book.test.ts` |
| `"R33-b: daily ride matches tomorrow"` | R33-b | `tests/04-search-book.test.ts` |
| `"R33-c: wrong to area returns nothing"` | R33-c | `tests/04-search-book.test.ts` |
| `"R33-d: seats equal to available are found"` | R33-d | `tests/04-search-book.test.ts` |
| `"R33-e: one more seat than available returns nothing"` | R33-e | `tests/04-search-book.test.ts` |
| `"R33-f: zero seats returns nothing"` | R33-f | `tests/04-search-book.test.ts` |
| `"R33-g: fractional seats returns nothing"` | R33-g | `tests/04-search-book.test.ts` |
| `"R33-h: invalid date returns nothing"` | R33-h | `tests/04-search-book.test.ts` |
| `"R33-i: yesterday returns nothing"` | R33-i | `tests/04-search-book.test.ts` |
| `"R33-j: date before today parameter returns nothing"` | R33-j | `tests/04-search-book.test.ts` |
| `"R33-k: unknown from area returns nothing"` | R33-k | `tests/04-search-book.test.ts` |
| `"R33-l: unknown to area returns nothing"` | R33-l | `tests/04-search-book.test.ts` |
| `"R33-m: same from and to returns nothing"` | R33-m | `tests/04-search-book.test.ts` |
| `"R33-n: womenOnly filter returns only women-only rides"` | R33-n | `tests/04-search-book.test.ts` |
| `"R33-o: acOnly filter excludes non-AC rides"` | R33-o | `tests/04-search-book.test.ts` |
| `"R33-p: acOnly with womenOnly finds r-2"` | R33-p | `tests/04-search-book.test.ts` |
| `"R33-q: weekdays ride matches only chosen weekday"` | R33-q | `tests/04-search-book.test.ts` |
| `"R33-r: oneoff ride matches only its date"` | R33-r | `tests/04-search-book.test.ts` |
| `"R33-s: full ride is excluded"` | R33-s | `tests/04-search-book.test.ts` |
| `"R33-t: ride with 3 seats matches 3 and not 4"` | R33-t | `tests/04-search-book.test.ts` |
| `"R33-u: ride of unverified vehicle is hidden"` | R33-u | `tests/04-search-book.test.ts` |
| `"R33-v: results ordered by time then id"` | R33-v | `tests/04-search-book.test.ts` |
| `"R33-w: search does not mutate state"` | R33-w | `tests/04-search-book.test.ts` |
| `"R33-x: empty state returns nothing"` | R33-x | `tests/04-search-book.test.ts` |
| `"R34-a: valid cash booking confirms with receipt fields"` | R34-a | `tests/04-search-book.test.ts` |
| `"R34-b: online booking is marked paid with fee totals"` | R34-b | `tests/04-search-book.test.ts` |
| `"R34-c: createdAt defaults to ISO timestamp"` | R34-c | `tests/04-search-book.test.ts` |
| `"R34-d: booking all remaining seats fills the ride"` | R34-d | `tests/04-search-book.test.ts` |
| `"R34-e: one seat above available is refused"` | R34-e | `tests/04-search-book.test.ts` |
| `"R34-f: zero seats refused"` | R34-f | `tests/04-search-book.test.ts` |
| `"R34-g: fractional seats refused"` | R34-g | `tests/04-search-book.test.ts` |
| `"R34-h: negative seats refused"` | R34-h | `tests/04-search-book.test.ts` |
| `"R34-i: unknown payment method refused"` | R34-i | `tests/04-search-book.test.ts` |
| `"R34-j: unknown passenger refused"` | R34-j | `tests/04-search-book.test.ts` |
| `"R34-k: driver account cannot book"` | R34-k | `tests/04-search-book.test.ts` |
| `"R34-l: unknown ride refused"` | R34-l | `tests/04-search-book.test.ts` |
| `"R34-m: full ride refused"` | R34-m | `tests/04-search-book.test.ts` |
| `"R34-n: invalid travel date refused"` | R34-n | `tests/04-search-book.test.ts` |
| `"R34-o: yesterday travel date refused"` | R34-o | `tests/04-search-book.test.ts` |
| `"R34-p: travel date not matching schedule refused"` | R34-p | `tests/04-search-book.test.ts` |
| `"R34-q: unknown pickup area refused"` | R34-q | `tests/04-search-book.test.ts` |
| `"R34-r: pickup outside radius refused"` | R34-r | `tests/04-search-book.test.ts` |
| `"R34-s: drop outside radius refused"` | R34-s | `tests/04-search-book.test.ts` |
| `"R34-t: pickup exactly at radius is allowed"` | R34-t | `tests/04-search-book.test.ts` |
| `"R34-u: pickup just above radius refused"` | R34-u | `tests/04-search-book.test.ts` |
| `"R34-v: refusal changes nothing"` | R34-v | `tests/04-search-book.test.ts` |
| `"R35-a: cash booking cancel restores seats and no refund"` | R35-a | `tests/04-search-book.test.ts` |
| `"R35-b: online booking cancel refunds full total"` | R35-b | `tests/04-search-book.test.ts` |
| `"R35-c: cancelling frees a full ride"` | R35-c | `tests/04-search-book.test.ts` |
| `"R35-d: unknown booking refused"` | R35-d | `tests/04-search-book.test.ts` |
| `"R35-e: driver cannot cancel a booking"` | R35-e | `tests/04-search-book.test.ts` |
| `"R35-f: another passenger cannot cancel"` | R35-f | `tests/04-search-book.test.ts` |
| `"R35-g: unknown user cannot cancel"` | R35-g | `tests/04-search-book.test.ts` |
| `"R35-h: already cancelled booking refused"` | R35-h | `tests/04-search-book.test.ts` |
| `"R35-i: cancel keeps the booking in history"` | R35-i | `tests/04-search-book.test.ts` |
| `"R36-a: seeded passenger sees b-1"` | R36-a | `tests/04-search-book.test.ts` |
| `"R36-b: passenger with no bookings gets empty list"` | R36-b | `tests/04-search-book.test.ts` |
| `"R36-c: passenger bookings newest first"` | R36-c | `tests/04-search-book.test.ts` |
| `"R36-d: same time bookings ordered by id descending"` | R36-d | `tests/04-search-book.test.ts` |
| `"R36-e: bookingsForPassenger does not mutate"` | R36-e | `tests/04-search-book.test.ts` |
| `"R37-a: seeded driver sees b-1"` | R37-a | `tests/04-search-book.test.ts` |
| `"R37-b: seeded second driver sees none"` | R37-b | `tests/04-search-book.test.ts` |
| `"R37-c: unknown driver gets empty list"` | R37-c | `tests/04-search-book.test.ts` |
| `"R37-d: driver sees only bookings for own rides"` | R37-d | `tests/04-search-book.test.ts` |
| `"R37-e: driver bookings same time ordered by id descending"` | R37-e | `tests/04-search-book.test.ts` |
| `"R37-f: bookingsForDriver does not mutate"` | R37-f | `tests/04-search-book.test.ts` |
| `"R38-a: seeded Ahmed earnings 180"` | R38-a | `tests/04-search-book.test.ts` |
| `"R38-b: seeded Fatima earnings 0"` | R38-b | `tests/04-search-book.test.ts` |
| `"R38-c: unknown driver earnings 0"` | R38-c | `tests/04-search-book.test.ts` |
| `"R38-d: confirmed bookings are summed"` | R38-d | `tests/04-search-book.test.ts` |
| `"R38-e: cancelled booking excluded"` | R38-e | `tests/04-search-book.test.ts` |
| `"R38-f: other driver's bookings excluded"` | R38-f | `tests/04-search-book.test.ts` |
| `"R38-g: driverEarnings does not mutate"` | R38-g | `tests/04-search-book.test.ts` |

R39, R40 and R41 are checked by hand in the browser before the pull request.

## 7. Risks
- Floating-point boundary at radius: use `<= radius + 1e-9` so exact 5 km passes; tests use areas at exactly 5 km (Saddar–Clifton) and just above (Sea View ≈ 5.385).
- Half-rupee rounding: integer subtotal `/ 10` and `Math.round` gives halves-up without float drift (45 → 4.5 → 5, 55 → 5.5 → 6).
- Double booking click: disable submit while the booking call is in flight? The rule re-checks seats on current state, so a second click after seats run out is refused; guard the button after success by showing the receipt.
- Stale ride after booking: receipt and page read ride from the live store snapshot so seats and status update immediately.
- Timezone drift on travel dates: all date math uses `isValidDateISO`/`matchesDate`/`weekdayOf` with UTC; inputs are `YYYY-MM-DD` strings only.
- Route map circle scale: km × 10 px with padding keeps all 20 area dots inside the 400×360 viewBox (max x 31 → 330, max y 28 → 300).
- Booking list privacy: passengers only see their own bookings via `bookingsForPassenger`; drivers see bookings only for their own rides and only passenger name/phone/route/fare (client decision), never CNIC or raw data.
- Refund correctness: online refund equals stored `fareTotal` (includes platform fee); cash refund is 0 with status `none`.
