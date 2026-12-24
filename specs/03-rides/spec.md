# Spec: Publish and manage rides

- Feature: 03 Rides
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
A verified driver turns a car and a daily routine into a ride offer. He sets his towns, when it runs (daily, chosen weekdays or a one-off date), the time, how many seats he can give, the fare per seat, the pickup and drop radius, and whether the ride is women-only or air-conditioned. The ride is stored with its remaining seats equal to its total, so passengers can find it in feature 04, and the driver sees his own offers newest first on his dashboard.

## 2. User stories
- As a verified driver, I want to publish my daily route (for example Gulshan-e-Iqbal to Korangi) with time, seats, fare and radius, so that passengers can find my empty seats.
- As a verified driver, I want to offer weekdays-only or one-off rides, so that my schedule fits my week.
- As a driver, I want only my own rides on my dashboard, newest first, so that I can review what passengers will see.
- As a passenger, I want wrong dates, bad routes and unverified drivers to be refused, so that whatever I find is real and safe.

## 3. Rules
- R19: Date format: a valid ISO date is a string of exactly four digits, a dash, two digits, a dash, two digits (`YYYY-MM-DD`) that is a real calendar date (month 1–12, day within that month, leap years included). Anything else is invalid.
- R20: Weekday: a valid ISO date maps to one of `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun` by the real calendar, independent of time zone. An invalid date has no weekday.
- R21: Ride date match: a ride runs on a date when the date is valid and the schedule matches — `daily` runs on every valid date; `weekdays` runs when that date's weekday is in the ride's chosen days (empty days never match); `oneoff` runs only on the ride's own date (missing date never matches). An invalid date matches nothing.
- R22: Publishing eligibility and places: only a driver account that is eligible to publish (verified driver profile and verified vehicle) may publish. The from area and to area must both be known areas and must be different. Refusals save nothing and keep existing rides unchanged.
- R23: Schedule: the type must be `daily`, `weekdays` or `oneoff`. For `weekdays`, days must be a non-empty list of known weekdays with no duplicates, stored in the standard week order `Mon` to `Sun`; anything else is refused. For `daily`, days are stored empty and a date is not stored. For `oneoff`, days are stored empty and a date is required: it must be a valid ISO date and not before the given today date (today itself is allowed); missing, invalid or past dates are refused. The time must be 24-hour `HH:MM`, from `00:00` to `23:59` inclusive, zero-padded.
- R24: Numbers and flags: seatsTotal must be a whole number from 1 to 6 inclusive and not more than the driver's verified vehicle seats. Fare per seat must be a whole number of PKR from 50 to 5000 inclusive. Pickup radius and drop radius must each be a whole number of km from 3 to 10 inclusive. `womenOnly` and `ac` are optional flags that default to false and are stored as true only when passed as boolean true.
- R25: Publishing a ride: a valid request succeeds with the new ride and a new state; the input state is never changed and existing rides stay the same. The ride gets the next ride id (`r-3` after the two seeded rides), the publishing driver's user id, his verified vehicle's id, the from and to areas, the normalized schedule (days for `weekdays`, date only for `oneoff`), the time, seatsTotal, seatsAvailable equal to seatsTotal, the fare per seat, the radii, the two flags, status `active`, and `createdAt` set to the supplied now (or the current time when omitted).
- R26: Ride lookup: looking up a ride by id gives the matching ride, or nothing for an unknown id, without changing anything.
- R27: Driver's rides: the list for a driver contains only that driver's rides, newest first by creation time, with equal times ordered by ride id descending (so a later publish with the same time comes first). An unknown or ride-less driver gets an empty list. Nothing is mutated.
- R28: Publish screen: a driver who is not eligible (pending, no profile, unverified vehicle) sees a card that leads to registration instead of the form. An eligible driver gets a form: from area, to area, schedule type (daily, weekdays with day chips, one-off with date), time, seats (up to the vehicle seats), fare per seat, pickup radius, drop radius, women-only and AC checkboxes. Rule errors show in an alert. Success opens the dashboard with the new ride listed first. The screen is guarded to driver accounts.
- R29: Driver dashboard: shows the driver's verified identity badges, total rides, "Publish a ride", and a list of the driver's own rides newest first. Each row shows route (from → to), schedule description, time, seats available out of total, fare per seat, pickup/drop radii, women-only and AC badges when set, and the active/full status. A driver with no rides sees an empty state with a publish button.

## 4. Acceptance criteria
- R19-a: Given `"2026-12-25"`, when checked as an ISO date, then it is valid.
- R19-b: Given `"2028-02-29"` (leap year), when checked, then it is valid.
- R19-c: Given `"2026-02-29"` (not a leap year), when checked, then it is invalid.
- R19-d: Given `"2026-04-31"` (April has 30 days), when checked, then it is invalid.
- R19-e: Given `"2026-01-01"` (minimum day and month), when checked, then it is valid.
- R19-f: Given `"2026-12-31"` (maximum day and month), when checked, then it is valid.
- R19-g: Given `"2026-01-00"` (day 0), when checked, then it is invalid.
- R19-h: Given `"2026-01-32"` (day 32), when checked, then it is invalid.
- R19-i: Given `"2026-00-10"` (month 0), when checked, then it is invalid.
- R19-j: Given `"2026-13-01"` (month 13), when checked, then it is invalid.
- R19-k: Given `"2026-1-05"` (not zero-padded), when checked, then it is invalid.
- R19-l: Given `"25-12-2026"` (wrong order), when checked, then it is invalid.
- R19-m: Given `"2026-12-25T00:00:00Z"` (has a time part), when checked, then it is invalid.
- R19-n: Given `""`, when checked, then it is invalid.
- R20-a: Given `"2026-12-25"`, when the weekday is asked, then the answer is `"Fri"`.
- R20-b: Given `"2026-12-21"`, when asked, then the answer is `"Mon"`.
- R20-c: Given `"2026-12-27"`, when asked, then the answer is `"Sun"`.
- R20-d: Given `"2027-01-01"` (across a year), when asked, then the answer is `"Fri"`.
- R20-e: Given `"2028-02-29"` (leap day), when asked, then the answer is `"Tue"`.
- R20-f: Given `"2026-02-30"` (not a real date), when asked, then the answer is `null`.
- R20-g: Given `"not-a-date"`, when asked, then the answer is `null`.
- R21-a: Given a `daily` ride and `"2026-12-25"`, when matched, then the answer is `true`.
- R21-b: Given a `daily` ride and `"2026-02-30"`, when matched, then the answer is `false`.
- R21-c: Given a `weekdays` ride with days `["Mon", "Wed"]` and a Monday `"2026-12-21"`, when matched, then the answer is `true`.
- R21-d: Given that ride and a Wednesday `"2026-12-23"`, when matched, then the answer is `true`.
- R21-e: Given that ride and a Tuesday `"2026-12-22"`, when matched, then the answer is `false`.
- R21-f: Given that ride and a Sunday `"2026-12-27"`, when matched, then the answer is `false`.
- R21-g: Given a `weekdays` ride with days `[]` and a Monday, when matched, then the answer is `false`.
- R21-h: Given a `oneoff` ride dated `"2026-12-31"` and `"2026-12-31"`, when matched, then the answer is `true`.
- R21-i: Given that ride and `"2026-12-30"` (day before), when matched, then the answer is `false`.
- R21-j: Given that ride and `"2027-01-01"` (day after), when matched, then the answer is `false`.
- R21-k: Given a `oneoff` ride with no date and `"2026-12-31"`, when matched, then the answer is `false`.
- R21-l: Given an unknown schedule type and `"2026-12-25"`, when matched, then the answer is `false`.
- R22-a: Given a passenger account, when publishing a valid request with that user id, then it is refused and no ride is added.
- R22-b: Given a pending driver (registered but not verified), when publishing, then it is refused and no ride is added.
- R22-c: Given an unknown driver id, when publishing, then it is refused and no ride is added.
- R22-d: Given a verified driver whose vehicle is not verified, when publishing, then it is refused and no ride is added.
- R22-e: Given an unknown from area `"nowhere"`, when publishing, then it is refused and no ride is added.
- R22-f: Given an unknown to area `"nowhere"`, when publishing, then it is refused and no ride is added.
- R22-g: Given the same from and to area `"saddar"`, when publishing, then it is refused and no ride is added.
- R23-a: Given schedule type `"monthly"`, when publishing, then it is refused and no ride is added.
- R23-b: Given type `weekdays` and days `[]`, when publishing, then it is refused.
- R23-c: Given type `weekdays` and days `["Mon", "Mon"]`, when publishing, then it is refused.
- R23-d: Given type `weekdays` and days `["Funday"]`, when publishing, then it is refused.
- R23-e: Given type `weekdays` and days `["Fri", "Mon"]`, when publishing succeeds, then the stored days are `["Mon", "Fri"]` (standard week order).
- R23-f: Given type `daily` with days `["Mon"]` and date `"2026-12-30"` passed, when publishing succeeds, then the stored days are `[]` and the stored date is `undefined`.
- R23-g: Given type `oneoff`, date equal to today `"2026-12-25"`, when publishing, then it succeeds (today is allowed).
- R23-h: Given type `oneoff` and date `"2026-12-26"` (just after today), when publishing, then it succeeds.
- R23-i: Given type `oneoff` and date `"2026-12-24"` (just before today), when publishing, then it is refused and no ride is added.
- R23-j: Given type `oneoff` with no date, when publishing, then it is refused.
- R23-k: Given type `oneoff` and date `"2026-02-30"` (not a real date), when publishing, then it is refused.
- R23-l: Given type `oneoff`, date `"2026-12-31"` and days `["Mon"]` passed, when publishing succeeds, then the date is `"2026-12-31"` and the stored days are `[]`.
- R23-m: Given time `"00:00"` (minimum), when publishing, then it is accepted.
- R23-n: Given time `"23:59"` (maximum), when publishing, then it is accepted.
- R23-o: Given time `"24:00"`, when publishing, then it is refused.
- R23-p: Given time `"7:30"` (not zero-padded), when publishing, then it is refused.
- R23-q: Given time `"07:60"`, when publishing, then it is refused.
- R23-r: Given time `"0730"` (no colon), when publishing, then it is refused.
- R24-a: Given seatsTotal `0`, when publishing, then it is refused.
- R24-b: Given seatsTotal `1` (minimum), when publishing, then it is accepted.
- R24-c: Given seatsTotal `6` (maximum for the seeded 6-seat car), when publishing, then it is accepted.
- R24-d: Given seatsTotal `7`, when publishing, then it is refused.
- R24-e: Given seatsTotal `3.5`, when publishing, then it is refused.
- R24-f: Given a verified driver with a 2-seat vehicle, seatsTotal `2` is accepted and seatsTotal `3` is refused.
- R24-g: Given fare per seat `49`, when publishing, then it is refused.
- R24-h: Given fare per seat `50` (minimum), when publishing, then it is accepted.
- R24-i: Given fare per seat `5000` (maximum), when publishing, then it is accepted.
- R24-j: Given fare per seat `5001`, when publishing, then it is refused.
- R24-k: Given fare per seat `100.5`, when publishing, then it is refused.
- R24-l: Given pickup radius `2` km, when publishing, then it is refused.
- R24-m: Given pickup radius `3` km (minimum), when publishing, then it is accepted.
- R24-n: Given pickup radius `10` km (maximum), when publishing, then it is accepted.
- R24-o: Given pickup radius `11` km, when publishing, then it is refused.
- R24-p: Given pickup radius `4.5` km, when publishing, then it is refused.
- R24-q: Given drop radius `2` km, when publishing, then it is refused.
- R24-r: Given drop radius `3` km (minimum), when publishing, then it is accepted.
- R24-s: Given drop radius `10` km (maximum), when publishing, then it is accepted.
- R24-t: Given drop radius `11` km, when publishing, then it is refused.
- R24-u: Given flags omitted, when publishing succeeds, then `womenOnly` is `false` and `ac` is `false`.
- R24-v: Given `womenOnly: true` and `ac: true`, when publishing succeeds, then both stored flags are `true`.
- R25-a: Given a valid publish by seeded driver Ahmed with explicit fields and `now`, when it succeeds, then the ride has id `"r-3"`, `driverId: "u-1"`, `vehicleId: "v-1"`, the from/to areas, `scheduleType: "weekdays"`, days `["Mon", "Wed"]`, `date: undefined`, the time, `seatsTotal` equal to `seatsAvailable`, the fare, radii, flags, `status: "active"` and `createdAt` equal to `now`.
- R25-b: Given a valid publish with no `now`, when it succeeds, then `createdAt` is an ISO timestamp string (starts `YYYY-MM-DDT`).
- R25-c: Given the seeded state and a valid publish, when it succeeds, then the input state still has 2 rides and is unchanged, the new state has 3 rides, and the two seeded rides are unchanged.
- R25-d: Given two valid publishes in a row, when both succeed, then their ids are `"r-3"` and `"r-4"`.
- R25-e: Given a refusal (for example fare too low), when publishing fails, then the input state is unchanged and no ride, booking, seat or user is added or changed.
- R26-a: Given the seeded state, when ride `"r-1"` is looked up, then the seeded Gulshan-e-Iqbal to Korangi ride is returned.
- R26-b: Given the seeded state, when ride `"r-999"` is looked up, then the answer is `undefined`.
- R26-c: Given the seeded state, when a ride is looked up, then the input state is unchanged.
- R27-a: Given the seeded state, when Ahmed's (`"u-1"`) rides are listed, then only `"r-1"` is returned.
- R27-b: Given the seeded state, when an unknown driver's rides are listed, then the answer is `[]`.
- R27-c: Given Fatima publishes a ride with `now` after the seeded `createdAt`, when her rides are listed, then the new ride comes before `"r-2"`.
- R27-d: Given Fatima publishes two rides with the same `now`, when her rides are listed, then they come in order `"r-4"`, `"r-3"`, `"r-2"` (id descending on equal times).
- R27-e: Given any listing, when rides are listed, then the input state is unchanged.
- R28 is checked by hand in the browser (guarded publish page, ineligible card, full form, rule errors in an alert, success lands on dashboard with the ride first).
- R29 is checked by hand in the browser (verified badges, ride count, rows with route, schedule, time, seats, fare, radii, women-only/AC badges, active/full status, newest first, empty state).

## 5. Edge cases
- One-off ride dated today is allowed; yesterday is refused even if it is the same weekday.
- A leap day (29 Feb) is accepted only in leap years; the weekday comes from the real calendar.
- Time at midnight `00:00` and `23:59` are valid; `24:00` is not.
- Days passed in random order (`Fri`, `Mon`) are stored in week order; duplicates are refused rather than cleaned silently.
- A daily or one-off ride never keeps stray days or dates; they are stored empty/absent.
- A 2-seat car cannot publish 6 seats even though 6 is within the global ride limit.
- A driver whose vehicle is not verified cannot publish even if his profile is verified.
- Two rides published at the same instant still order deterministically by id descending.
- Publishing twice (double click) is allowed only if seats and limits allow; the second gets the next id (feature 03 does not limit rides per driver).

## 6. Not included
- Searching rides, booking seats, fares with platform fee, payment, cancellation, refunds (feature 04).
- Editing, pausing, deleting or completing a ride (a ride's lifecycle after publishing).
- Recurring exceptions (holidays, skipped days) or multiple times per ride.
- Recurring weekly fares or distance-based pricing.
- Notifying drivers when a seat is booked (feature 04 shows bookings on the dashboard).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which schedule types? | Daily, chosen weekdays, or a one-off date (not before today). |
| Can a ride start in the past? | No for a one-off date; daily and weekdays run from any valid date. |
| Seats limits? | Ride seats 1 to 6, and not more than the car's seats (2 to 6). |
| Fare per seat limits? | PKR 50 to 5000 whole rupees. |
| Radius limits? | Pickup and drop radius 3 to 10 km whole km. |
| Can an unverified driver publish? | No, only verified driver + verified vehicle. |
| Order of a driver's rides? | Newest first, same time by id descending. |

## 8. Change log
- v1 (2026-12-25): first version
