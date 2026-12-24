# Tasks: Search and book rides

- Plan: specs/04-search-book/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R30–R38): Write the tests for every acceptance criterion in `tests/04-search-book.test.ts` and add contract stubs that throw "Not built yet" | Files: tests/04-search-book.test.ts, lib/sathchalo.ts | Done when: `npm test` runs and every new test fails with "Not built yet"
- [x] 2 (R30–R32): Build `distanceKm`, `quoteFare`, `radiusCheck` | Files: lib/sathchalo.ts | Done when: R30-a to R32-m pass
- [x] 3 (R33): Build `searchRides` (date/town/seat validation, schedule match, active seats, eligibility, AC/women-only filters, time then id ordering) | Files: lib/sathchalo.ts | Done when: R33-a to R33-x pass
- [x] 4 (R34–R35): Build `bookRide` and `cancelBooking` with all refusals, seat updates, full/active status, refunds and history | Files: lib/sathchalo.ts | Done when: R34-a to R35-i pass
- [x] 5 (R36–R38): Build `bookingsForPassenger`, `bookingsForDriver`, `driverEarnings` and `lib/format.ts` display helpers | Files: lib/sathchalo.ts, lib/format.ts | Done when: R36-a to R38-g pass and the whole suite is green
- [x] 6 (R39): Add `bookRide`/`cancelBooking` store actions, `components/RouteMap.tsx`, `/search` (filters, live results, cards) and `/rides/[id]` (map, trust card, booking form with live quote/radius check, receipt, guest prompt, not-found) | Files: lib/store.ts, components/RouteMap.tsx, app/search/page.tsx, app/rides/[id]/page.tsx | Done when: `npm run build` passes and by hand a passenger searches, opens a ride, sees the map and radius lines, books online and sees the receipt with updated seats
- [x] 7 (R40): Build `/bookings` (guarded passenger, newest first cards, fare breakdown, status/refund, cancel button, empty state) | Files: app/bookings/page.tsx | Done when: `npm run build` passes and by hand cancelling a confirmed online booking shows Refunded and cancelling a cash booking shows no refund, and the seats return on the ride page
- [x] 8 (R41): Update `/driver/dashboard` with the Earnings stat and Bookings section (passenger name/phone, travel date, route, seats, breakdown, payment, status, cancelled styling, empty state) | Files: app/driver/dashboard/page.tsx | Done when: `npm run build` passes and by hand the driver sees b-1, earnings 180, and a new booking from another passenger with the right totals
- [x] Last: run `npm test` and `npm run build`, finish by-hand checks, set the spec status to Done | Done when: both are green and every check passes (tick on docs/readme)
