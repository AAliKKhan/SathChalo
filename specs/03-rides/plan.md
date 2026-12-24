# Plan: Publish and manage rides

- Spec: specs/03-rides/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Add pure date helpers and the `publishRide` rule to `lib/sathchalo.ts` on top of feature 02's eligibility rules. `publishRide` validates in a fixed order (driver eligible → areas → schedule → time → seats/fare/radii/flags) on a clone, so any refusal returns `{ ok: false, error }` without touching the input. The store gets a `publishRide` action that fills `now`. The driver dashboard is expanded from the 02 shell into the real list (stats, cards, empty state) using a shared `RideCard`. A new guarded page `/driver/rides/new` holds the publish form with day chips and a date input; success returns to the dashboard. Search and booking are feature 04 and only read the rides created here.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/03-rides/*` | New | Spec, plan, tasks |
| `lib/sathchalo.ts` | Changed | R19–R27 rules + `describeSchedule` helper |
| `tests/03-rides.test.ts` | New | One test per acceptance criterion |
| `lib/store.ts` | Changed | `publishRide` action (fills `now`) |
| `components/RideCard.tsx` | New | Shared ride card (route, schedule, time, seats, fare, radii, flags, status) |
| `app/driver/rides/new/page.tsx` | New | Guarded publish form (R28) |
| `app/driver/dashboard/page.tsx` | Changed | Full ride list, stats, empty state (R29) |
| `AGENTS.md` | Checked | Section 10 already lists these functions |

## 3. Data
- Uses `Ride` from feature 01 (`id, driverId, vehicleId, fromAreaId, toAreaId, scheduleType, days, date?, time, seatsTotal, seatsAvailable, farePerSeat, pickupRadiusKm, dropRadiusKm, womenOnly, ac, status, createdAt`).
- `driverId` on a ride is the driver's **user id** (same as seeds `r-1`/`r-2`), because eligibility is keyed by user id (`canPublishRides`).
- A newly published ride always starts `seatsAvailable = seatsTotal` and `status = 'active'`.
- `days` is stored in `WEEKDAYS` order; `date` exists only for `oneoff`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `isValidDateISO(dateISO)` | string | boolean | R19 |
| `weekdayOf(dateISO)` | string | `Weekday \| null` | R20 |
| `matchesDate(ride, dateISO)` | `Ride`, string | boolean | R21 |
| `publishRide(state, input)` | state + `{ driverId, fromAreaId, toAreaId, scheduleType, days?, date?, time, seatsTotal, farePerSeat, pickupRadiusKm, dropRadiusKm, womenOnly?, ac?, today, now? }` | `Result<Ride>` | R22–R25 |
| `rideById(state, rideId)` | state, ride id | `Ride \| undefined` | R26 |
| `ridesForDriver(state, driverId)` | state, user id | `Ride[]` (newest first) | R27 |

Helpers (allowed in `lib/sathchalo.ts`, already listed in AGENTS section 10):
- `describeSchedule(ride)` → `"Daily"`, `"Mon, Wed, Fri"` (WEEKDAYS order), or `"One-off (YYYY-MM-DD)"`.
- `getArea(areaId)` from `lib/areas.ts` validates area ids and gives names for the UI.

Implementation notes:
- `isValidDateISO`: strict regex `/^\d{4}-\d{2}-\d{2}$/`, parse numbers, month 1–12, day 1–`daysInMonth(year, month)` with the Gregorian leap rule.
- `weekdayOf`: build `Date.UTC(year, month - 1, day)` after validation; map `getUTCDay()` (`0=Sun … 6=Sat`) to `Weekday`.
- `matchesDate`: validate with `isValidDateISO` first; then switch on `ride.scheduleType`.
- `publishRide` validation order: eligible driver (`canPublishRides(state, driverId)`) → from/to known and different → schedule type/days/date → time regex and ranges → seatsTotal integer 1–6 and ≤ vehicle seats → fare 50–5000 whole → pickup radius 3–10 whole → drop radius 3–10 whole → flags (`true` only when `=== true`). Then clone, build id with `nextId("r", next.rides.map(r => r.id))`, push, return.
- `ridesForDriver`: filter by `driverId`, sort `createdAt` descending, tie `id` descending (string compare is fine for `r-N`; for mixed widths use numeric suffix compare via `nextId`-style regex).

## 5. Screens
- `/driver/rides/new` (guarded driver):
  - Not eligible: card "Verify before you publish" (masked CNIC + pending badge if profile exists) with buttons to `/driver/register` or the dashboard demo-verify action.
  - Eligible: form in stacked sections — "Route" (from area select, to area select, swap optional), "Schedule" (radio chips Daily / Weekdays / One-off; weekday chips when weekdays; date input `min={today}` when oneoff), "Time & seats" (time input, seats select 1..vehicle.seats, fare per seat), "Pickup & drop radius" (two range/number fields 3–10 km with both endpoint labels), "Preferences" (women-only, AC checkboxes), error alert, submit "Publish ride". Success → `router.push('/driver/dashboard')`.
  - Hint that area ids are Karachi towns and radius means "within X km of the from/to area".
- `/driver/dashboard` (guarded driver):
  - Keeps identity/verified/insured badges and pending handling from feature 02.
  - Verified: stats row (total rides, seats available across active rides, status), header buttons "Reset demo data" and "Publish a ride".
  - "My rides" section: newest first, each a `RideCard` with route, schedule description, time, seats left/total, fare per seat, radii, badges for women-only/AC, status badge; empty state with publish button.
- `components/RideCard.tsx`: props `{ ride, driverName?, vehicle?, href? }`; pure display, links when `href` is given (feature 04 uses it in search results).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `"R19-a: 2026-12-25 is a valid ISO date"` | R19-a | `tests/03-rides.test.ts` |
| `"R19-b: 2028-02-29 leap day is valid"` | R19-b | `tests/03-rides.test.ts` |
| `"R19-c: 2026-02-29 non-leap is invalid"` | R19-c | `tests/03-rides.test.ts` |
| `"R19-d: 2026-04-31 is invalid"` | R19-d | `tests/03-rides.test.ts` |
| `"R19-e: 2026-01-01 minimum is valid"` | R19-e | `tests/03-rides.test.ts` |
| `"R19-f: 2026-12-31 maximum is valid"` | R19-f | `tests/03-rides.test.ts` |
| `"R19-g: 2026-01-00 day zero is invalid"` | R19-g | `tests/03-rides.test.ts` |
| `"R19-h: 2026-01-32 day 32 is invalid"` | R19-h | `tests/03-rides.test.ts` |
| `"R19-i: 2026-00-10 month zero is invalid"` | R19-i | `tests/03-rides.test.ts` |
| `"R19-j: 2026-13-01 month 13 is invalid"` | R19-j | `tests/03-rides.test.ts` |
| `"R19-k: 2026-1-05 not padded is invalid"` | R19-k | `tests/03-rides.test.ts` |
| `"R19-l: 25-12-2026 wrong order is invalid"` | R19-l | `tests/03-rides.test.ts` |
| `"R19-m: date with time part is invalid"` | R19-m | `tests/03-rides.test.ts` |
| `"R19-n: empty date is invalid"` | R19-n | `tests/03-rides.test.ts` |
| `"R20-a: 2026-12-25 is Fri"` | R20-a | `tests/03-rides.test.ts` |
| `"R20-b: 2026-12-21 is Mon"` | R20-b | `tests/03-rides.test.ts` |
| `"R20-c: 2026-12-27 is Sun"` | R20-c | `tests/03-rides.test.ts` |
| `"R20-d: 2027-01-01 is Fri"` | R20-d | `tests/03-rides.test.ts` |
| `"R20-e: 2028-02-29 is Tue"` | R20-e | `tests/03-rides.test.ts` |
| `"R20-f: 2026-02-30 has no weekday"` | R20-f | `tests/03-rides.test.ts` |
| `"R20-g: garbage has no weekday"` | R20-g | `tests/03-rides.test.ts` |
| `"R21-a: daily matches a valid date"` | R21-a | `tests/03-rides.test.ts` |
| `"R21-b: daily does not match an invalid date"` | R21-b | `tests/03-rides.test.ts` |
| `"R21-c: weekdays matches Monday"` | R21-c | `tests/03-rides.test.ts` |
| `"R21-d: weekdays matches Wednesday"` | R21-d | `tests/03-rides.test.ts` |
| `"R21-e: weekdays skips Tuesday"` | R21-e | `tests/03-rides.test.ts` |
| `"R21-f: weekdays skips Sunday"` | R21-f | `tests/03-rides.test.ts` |
| `"R21-g: weekdays with no days matches nothing"` | R21-g | `tests/03-rides.test.ts` |
| `"R21-h: oneoff matches its date"` | R21-h | `tests/03-rides.test.ts` |
| `"R21-i: oneoff skips the day before"` | R21-i | `tests/03-rides.test.ts` |
| `"R21-j: oneoff skips the day after"` | R21-j | `tests/03-rides.test.ts` |
| `"R21-k: oneoff without date matches nothing"` | R21-k | `tests/03-rides.test.ts` |
| `"R21-l: unknown schedule matches nothing"` | R21-l | `tests/03-rides.test.ts` |
| `"R22-a: passenger cannot publish"` | R22-a | `tests/03-rides.test.ts` |
| `"R22-b: pending driver cannot publish"` | R22-b | `tests/03-rides.test.ts` |
| `"R22-c: unknown driver cannot publish"` | R22-c | `tests/03-rides.test.ts` |
| `"R22-d: unverified vehicle cannot publish"` | R22-d | `tests/03-rides.test.ts` |
| `"R22-e: unknown from area is refused"` | R22-e | `tests/03-rides.test.ts` |
| `"R22-f: unknown to area is refused"` | R22-f | `tests/03-rides.test.ts` |
| `"R22-g: same from and to area is refused"` | R22-g | `tests/03-rides.test.ts` |
| `"R23-a: unknown schedule type is refused"` | R23-a | `tests/03-rides.test.ts` |
| `"R23-b: weekdays empty days refused"` | R23-b | `tests/03-rides.test.ts` |
| `"R23-c: weekdays duplicate days refused"` | R23-c | `tests/03-rides.test.ts` |
| `"R23-d: weekdays unknown day refused"` | R23-d | `tests/03-rides.test.ts` |
| `"R23-e: weekdays days stored in week order"` | R23-e | `tests/03-rides.test.ts` |
| `"R23-f: daily ignores days and date"` | R23-f | `tests/03-rides.test.ts` |
| `"R23-g: oneoff today is allowed"` | R23-g | `tests/03-rides.test.ts` |
| `"R23-h: oneoff tomorrow is allowed"` | R23-h | `tests/03-rides.test.ts` |
| `"R23-i: oneoff yesterday refused"` | R23-i | `tests/03-rides.test.ts` |
| `"R23-j: oneoff missing date refused"` | R23-j | `tests/03-rides.test.ts` |
| `"R23-k: oneoff impossible date refused"` | R23-k | `tests/03-rides.test.ts` |
| `"R23-l: oneoff keeps date and drops days"` | R23-l | `tests/03-rides.test.ts` |
| `"R23-m: time 00:00 accepted"` | R23-m | `tests/03-rides.test.ts` |
| `"R23-n: time 23:59 accepted"` | R23-n | `tests/03-rides.test.ts` |
| `"R23-o: time 24:00 refused"` | R23-o | `tests/03-rides.test.ts` |
| `"R23-p: time 7:30 refused"` | R23-p | `tests/03-rides.test.ts` |
| `"R23-q: time 07:60 refused"` | R23-q | `tests/03-rides.test.ts` |
| `"R23-r: time 0730 refused"` | R23-r | `tests/03-rides.test.ts` |
| `"R24-a: 0 seats refused"` | R24-a | `tests/03-rides.test.ts` |
| `"R24-b: 1 seat accepted"` | R24-b | `tests/03-rides.test.ts` |
| `"R24-c: 6 seats accepted"` | R24-c | `tests/03-rides.test.ts` |
| `"R24-d: 7 seats refused"` | R24-d | `tests/03-rides.test.ts` |
| `"R24-e: fractional seats refused"` | R24-e | `tests/03-rides.test.ts` |
| `"R24-f: seats above vehicle capacity refused"` | R24-f | `tests/03-rides.test.ts` |
| `"R24-g: fare 49 refused"` | R24-g | `tests/03-rides.test.ts` |
| `"R24-h: fare 50 accepted"` | R24-h | `tests/03-rides.test.ts` |
| `"R24-i: fare 5000 accepted"` | R24-i | `tests/03-rides.test.ts` |
| `"R24-j: fare 5001 refused"` | R24-j | `tests/03-rides.test.ts` |
| `"R24-k: fractional fare refused"` | R24-k | `tests/03-rides.test.ts` |
| `"R24-l: pickup radius 2 refused"` | R24-l | `tests/03-rides.test.ts` |
| `"R24-m: pickup radius 3 accepted"` | R24-m | `tests/03-rides.test.ts` |
| `"R24-n: pickup radius 10 accepted"` | R24-n | `tests/03-rides.test.ts` |
| `"R24-o: pickup radius 11 refused"` | R24-o | `tests/03-rides.test.ts` |
| `"R24-p: fractional pickup radius refused"` | R24-p | `tests/03-rides.test.ts` |
| `"R24-q: drop radius 2 refused"` | R24-q | `tests/03-rides.test.ts` |
| `"R24-r: drop radius 3 accepted"` | R24-r | `tests/03-rides.test.ts` |
| `"R24-s: drop radius 10 accepted"` | R24-s | `tests/03-rides.test.ts` |
| `"R24-t: drop radius 11 refused"` | R24-t | `tests/03-rides.test.ts` |
| `"R24-u: flags default to false"` | R24-u | `tests/03-rides.test.ts` |
| `"R24-v: flags true are stored"` | R24-v | `tests/03-rides.test.ts` |
| `"R25-a: publish stores full ride with next id"` | R25-a | `tests/03-rides.test.ts` |
| `"R25-b: createdAt defaults to ISO timestamp"` | R25-b | `tests/03-rides.test.ts` |
| `"R25-c: publish leaves input and seeded rides unchanged"` | R25-c | `tests/03-rides.test.ts` |
| `"R25-d: two publishes get r-3 and r-4"` | R25-d | `tests/03-rides.test.ts` |
| `"R25-e: refusal changes nothing"` | R25-e | `tests/03-rides.test.ts` |
| `"R26-a: rideById returns seeded ride"` | R26-a | `tests/03-rides.test.ts` |
| `"R26-b: rideById unknown returns undefined"` | R26-b | `tests/03-rides.test.ts` |
| `"R26-c: rideById does not mutate state"` | R26-c | `tests/03-rides.test.ts` |
| `"R27-a: ridesForDriver returns only own rides"` | R27-a | `tests/03-rides.test.ts` |
| `"R27-b: ridesForDriver unknown driver is empty"` | R27-b | `tests/03-rides.test.ts` |
| `"R27-c: ridesForDriver newest first"` | R27-c | `tests/03-rides.test.ts` |
| `"R27-d: ridesForDriver same time ordered by id descending"` | R27-d | `tests/03-rides.test.ts` |
| `"R27-e: ridesForDriver does not mutate state"` | R27-e | `tests/03-rides.test.ts` |

R28 and R29 are checked by hand in the browser before the pull request.

## 7. Risks
- Time-zone drift in weekday math: compute with `Date.UTC` and `getUTCDay`, never local `Date` parsing of `YYYY-MM-DD`.
- Vehicle capacity mismatch: seatsTotal is checked against the verified vehicle (`vehicleForDriver(state, driverId)`), not only the global 6.
- Stray fields on rides: daily/weekdays/oneoff each clear the fields that do not apply before pushing, so `matchesDate` and feature 04 search never see contradictory rides.
- Driver id confusion: rides store user ids; tests use `"u-1"`/`"u-2"` and confirm `vehicleId: "v-1"`.
- Sorting non-deterministic on equal times: explicit tie-break on numeric id suffix.
- Stale dashboard: dashboard reads from `useAppState`, so after publishing the new ride appears without a reload.
