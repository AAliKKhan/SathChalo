# Spec: Search and book rides

- Feature: 04 Search and booking
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
A passenger finds a ride that runs on their date between two towns and books seats. The app charges the fare per seat, adds a 10% platform fee (rounded to the nearest rupee, halves up), checks that the home pickup and destination drop are within the driver's radii, and takes a demo online payment or marks cash to pay on the ride. Passengers see their bookings and can cancel; cancelling gives the seats back to the ride and refunds the full paid total for online payments only. Drivers see who booked, the fare breakdown and their earnings.

## 2. User stories
- As a passenger, I want to search rides by date, from town, to town and seats, with AC or women-only filters, so that I only see rides that fit my trip.
- As a passenger, I want my home pickup and destination drop checked against the driver's radius before booking, so that I know the driver will come to me.
- As a passenger, I want to pay online (demo) or pay cash on the ride, and see exactly what I pay including the platform fee.
- As a passenger, I want to cancel my booking and get my seats back, and a full refund for online payments.
- As a driver, I want to see each booking with the passenger's name, phone, pickup/drop towns, seats, fare breakdown and payment method, and my total earnings.

## 3. Rules
- R30: Distance between two towns: for areas with km coordinates, the straight-line (as-the-crow-flies) distance is the square root of the sum of squared coordinate differences. It is symmetric and zero for the same town.
- R31: Fare quote for a fare per seat and number of seats: subtotal = fare per seat × seats; platform fee = 10% of subtotal rounded to the nearest rupee, halves rounded up; fare total = subtotal + platform fee; driver earning = subtotal.
- R32: Radius check for a ride and a pickup town and drop town: pickup distance is the distance from the pickup town to the ride's from town; drop distance is the distance from the drop town to the ride's to town. Pickup is OK when its distance is at most the ride's pickup radius (equality allowed); drop is OK when its distance is at most the ride's drop radius (equality allowed). The check is OK when both are OK. A missing/unknown area makes that side (and the check) not OK with distance reported as infinity. The message is: both OK `"Pickup and drop are within the radius."`; pickup only not OK `"Pickup is too far from the ride's from area."`; drop only not OK `"Drop is too far from the ride's to area."`; both not OK `"Pickup and drop are too far from the ride's route."`; unknown area `"Choose a valid pickup and drop area."`
- R33: Search: a ride matches when the date is a valid ISO date today or later, from and to are two different known towns, seats is a whole number from 1 to 6, the ride runs on that date by its schedule, the ride's from and to towns equal the searched towns, the ride is `active` with at least the requested seats available, the ride's driver still passes publishing eligibility with that same verified vehicle, and the optional filters pass (`acOnly` true needs AC; `womenOnly` true needs a women-only ride). Invalid dates, past dates, unknown or same towns, or invalid seat counts match nothing. Results are ordered by departure time ascending, then ride id ascending. Search never changes state.
- R34: Booking: a passenger account books seats on an active ride for a valid travel date that is today or later and on which the ride runs (by schedule). Seats must be a whole number from 1 up to the ride's remaining seats. Payment method must be `online` or `cash`. Pickup and drop must be known towns that pass the radius check for the ride. Rules are checked on the current state; any refusal returns an error and changes nothing (no booking, no seat change, no state change). A valid request creates a confirmed booking with the next booking id (`b-2` after the seeded booking): the ride's driver user id, the passenger, travel date, pickup/drop towns, seats, fare quote fields (subtotal, platform fee, fare total, driver earning), payment status `paid` for online or `pay_on_ride` for cash, status `confirmed`, refund amount 0, refund status `none`, and `createdAt` = supplied now or the current time. The ride's available seats drop by the booked seats and its status becomes `full` when none remain (otherwise stays `active`).
- R35: Cancelling: only the passenger who owns the booking may cancel it, and only while it is `confirmed`. A cancelled booking stays in history with status `cancelled`; an online (already paid) booking gets a full refund of the fare total (refund amount = fare total, refund status `refunded`); a cash booking gets no refund (amount 0, status `none`). The booked seats go back to the ride and a `full` ride becomes `active` again. Unknown booking, wrong user (driver or another passenger), unknown user, or an already cancelled booking is refused and nothing changes.
- R36: Passenger bookings: lists only that passenger's bookings, newest first by creation time, equal times ordered by booking id descending; unknown passenger or none gives an empty list; nothing is mutated.
- R37: Driver bookings: lists only bookings for that driver's rides, newest first by creation time, equal times ordered by booking id descending; unknown driver or none gives an empty list; nothing is mutated. The driver's list shows the passenger's name and phone (from the user account), pickup and drop towns, seats, fare breakdown and payment method.
- R38: Driver earnings: the sum of driver earnings of that driver's confirmed bookings (cancelled bookings count zero); unknown driver or none gives 0; nothing is mutated.
- R39: Search and ride detail screens: `/search` is open to everyone and has filters (date default today, from town default Gulshan-e-Iqbal, to town default Korangi, seats default 1, AC only, women only) and live results as ride cards with driver name and a link to the ride detail. `/rides/[id]` shows the route on a map with pickup/drop radius circles, the verified driver and vehicle, schedule, time, seats and fare. A signed-in passenger gets a booking form (travel date, pickup town, drop town, seats, online/cash payment with live fare quote and live radius check with distances and OK/not OK lines); errors show in an alert; success shows a receipt (booking id, status, payment status, fare breakdown) and updated seats. A non-passenger or guest sees a prompt to sign in as a passenger. An unknown ride shows a not-found card.
- R40: Passenger bookings screen: `/bookings` is guarded to passenger accounts and lists the passenger's bookings newest first with route, travel date, pickup/drop towns, seats, fare breakdown, payment status, booking status, and for cancelled online bookings the refunded amount. Confirmed bookings have a cancel action that updates the list and frees the seats. Empty state links to search. No full CNIC is shown anywhere.
- R41: Driver dashboard bookings and earnings: the verified dashboard shows total earnings (PKR) in the stats, and a "Bookings" section listing the driver's bookings newest first with passenger name and phone, travel date, seats, pickup → drop towns, fare breakdown (subtotal, platform fee, total, driver earning), payment method/status and confirmed/cancelled status, with cancelled rows visually marked. A driver with no bookings sees an empty state. Drivers have no cancel button.

## 4. Acceptance criteria
- R30-a: Given the same area Saddar twice, when distance is computed, then it is 0.
- R30-b: Given Saddar and Clifton, when distance is computed, then it is 5.
- R30-c: Given NIPA and Gulshan-e-Iqbal, when distance is computed, then it is about 3.606.
- R30-d: Given NIPA and Gulshan-e-Iqbal in either order, when distance is computed, then both answers are equal.
- R30-e: Given Nazimabad and Gulberg, when distance is computed, then it is about 2.236.
- R31-a: Given fare 180 and 1 seat, when quoted, then subtotal 180, fee 18, total 198, driver earning 180.
- R31-b: Given fare 180 and 2 seats, when quoted, then subtotal 360, fee 36, total 396, driver earning 360.
- R31-c: Given subtotal 55 (fee 5.5), when quoted, then fee is 6 and total is 61.
- R31-d: Given subtotal 54 (fee 5.4), when quoted, then fee is 5 and total is 59.
- R31-e: Given subtotal 51 (fee 5.1), when quoted, then fee is 5 and total is 56.
- R31-f: Given subtotal 65 (fee 6.5), when quoted, then fee is 7 and total is 72.
- R31-g: Given fare 5000 and 6 seats, when quoted, then subtotal 30000, fee 3000, total 33000, driver earning 30000.
- R31-h: Given subtotal 50 (fee 5.0), when quoted, then fee is 5 and total is 55.
- R31-i: Given subtotal 45 (fee 4.5, halves up), when quoted, then fee is 5 and total is 50.
- R32-a: Given ride r-1 (Gulshan-e-Iqbal → Korangi, 5 km each), pickup NIPA and drop Korangi, when checked, then OK is true, both sides OK, pickup distance about 3.606, drop distance 0, and the message says both are within the radius.
- R32-b: Given r-1, pickup Bahadurabad (about 7.071 km) and drop Korangi, when checked, then pickup is not OK, drop is OK, overall not OK, and the message says pickup is too far.
- R32-c: Given r-1, pickup NIPA and drop Saddar (12 km from Korangi), when checked, then pickup is OK, drop is not OK, overall not OK, and the message says drop is too far.
- R32-d: Given r-1, pickup Bahadurabad and drop Saddar, when checked, then both sides and overall are not OK and the message says pickup and drop are too far.
- R32-e: Given a ride from Clifton with 5 km pickup radius, pickup Saddar (exactly 5 km), when checked, then pickup is OK (equality allowed).
- R32-f: Given that ride, pickup DHA (about 3.606 km, just under 5), when checked, then pickup is OK.
- R32-g: Given that ride, pickup Sea View (about 5.385 km, just over 5), when checked, then pickup is not OK.
- R32-h: Given seeded r-2 (to Clifton, 5 km drop radius), drop Saddar (exactly 5 km), when checked, then drop is OK (equality allowed).
- R32-i: Given r-2, drop Sea View (about 5.385 km, just over 5), when checked, then drop is not OK.
- R32-j: Given pickup area `"nowhere"`, when checked, then pickup is not OK, its distance is infinity and the message asks for a valid area.
- R32-k: Given drop area `"nowhere"`, when checked, then drop is not OK, its distance is infinity and the message asks for a valid area.
- R32-l: Given a ride from Clifton to Saddar with 10 km radii, pickup Bahadurabad (about 6.325 km) and drop Sea View (exactly 10 km from Saddar), when checked, then both sides and overall are OK (uses the ride's own radii).
- R32-m: Given a ride, when checked, then the ride object is unchanged.
- R33-a: Given the seeded state, searching today `"2026-12-25"` from Gulshan-e-Iqbal to Korangi for 1 seat, then only `"r-1"` is returned.
- R33-b: Given the seeded state, searching tomorrow `"2026-12-26"` on that route, then `"r-1"` (daily) is returned.
- R33-c: Given the seeded state, searching Gulshan-e-Iqbal to Clifton, then the answer is `[]`.
- R33-d: Given the seeded state (r-1 has 5 seats left), searching for 5 seats, then `"r-1"` is returned (exactly at the limit).
- R33-e: Given the seeded state, searching for 6 seats, then the answer is `[]` (just above 5).
- R33-f: Given seats 0, then the answer is `[]`.
- R33-g: Given seats 1.5, then the answer is `[]`.
- R33-h: Given date `"2026-02-30"`, then the answer is `[]`.
- R33-i: Given date `"2026-12-24"` with today `"2026-12-25"`, then the answer is `[]`.
- R33-j: Given date `"2026-12-25"` with today `"2026-12-26"`, then the answer is `[]`.
- R33-k: Given from area `"nowhere"`, then the answer is `[]`.
- R33-l: Given to area `"nowhere"`, then the answer is `[]`.
- R33-m: Given the same from and to area, then the answer is `[]`.
- R33-n: Given the seeded state, searching North Nazimabad to Clifton with womenOnly true, then `"r-2"` is returned; searching Gulshan-e-Iqbal to Korangi with womenOnly true returns `[]`.
- R33-o: Given a newly published non-AC ride from Gulshan-e-Iqbal to Korangi, searching with acOnly true returns only AC rides (`"r-1"`), while without the filter both are returned.
- R33-p: Given the seeded state, searching North Nazimabad to Clifton with acOnly true and womenOnly true, then `"r-2"` is returned.
- R33-q: Given a weekdays ride on Monday from Gulshan-e-Iqbal to Landhi, searching Monday `"2026-12-28"` finds it and searching Tuesday `"2026-12-29"` does not.
- R33-r: Given a one-off ride dated `"2026-12-31"` from Gulshan-e-Iqbal to Airport, searching `"2026-12-31"` finds it and searching `"2027-01-01"` does not.
- R33-s: Given a full ride (0 seats left), searching for 1 seat does not return it.
- R33-t: Given a newly published ride with 3 seats, searching for 3 seats includes it and searching for 4 seats does not include it (only r-1 remains).
- R33-u: Given the seeded state with Ahmed's vehicle marked unverified, searching his route returns `[]`.
- R33-v: Given rides at 07:00 (two, ids r-3 and r-4), 06:30 (r-5) and the seeded 07:30 (r-1), searching returns ids `["r-5", "r-3", "r-4", "r-1"]` (time ascending, then id ascending).
- R33-w: Given the seeded state, when searched, then the input state is unchanged.
- R33-x: Given an empty state, searching returns `[]`.
- R34-a: Given seeded state, Sara books r-1 for today with pickup NIPA, drop Korangi, 1 seat, cash, today `"2026-12-25"` and now `"2026-12-25T09:00:00.000Z"`, then the booking has id `"b-2"`, rideId `"r-1"`, driverId `"u-1"`, passengerId `"u-3"`, travelDate today, pickup `"nipa"`, drop `"korangi"`, seats 1, subtotal 180, fee 18, total 198, driver earning 180, paymentMethod `cash`, paymentStatus `pay_on_ride`, status `confirmed`, refundAmount 0, refundStatus `none`, createdAt now; r-1 seatsAvailable becomes 4, status stays `active`, and bookings count becomes 2.
- R34-b: Given the same with paymentMethod `online` and 2 seats, then paymentStatus is `paid`, subtotal 360, fee 36, total 396, driver earning 360, and r-1 seatsAvailable becomes 3.
- R34-c: Given a valid booking with no now, then createdAt is an ISO timestamp string (starts `YYYY-MM-DDT`).
- R34-d: Given r-1 (5 seats left), booking 5 seats succeeds and the ride becomes `full` with 0 seats left.
- R34-e: Given r-1, booking 6 seats is refused, r-1 still has 5 seats left, and no booking is added.
- R34-f: Given seats 0, booking is refused and nothing changes.
- R34-g: Given seats 1.5, booking is refused and nothing changes.
- R34-h: Given seats -1, booking is refused and nothing changes.
- R34-i: Given paymentMethod `"card"`, booking is refused and nothing changes.
- R34-j: Given passengerId `"u-999"`, booking is refused and nothing changes.
- R34-k: Given passengerId `"u-1"` (a driver account), booking is refused and nothing changes.
- R34-l: Given rideId `"r-999"`, booking is refused and nothing changes.
- R34-m: Given a full ride, booking 1 seat is refused and nothing changes.
- R34-n: Given travelDate `"2026-02-30"`, booking is refused and nothing changes.
- R34-o: Given travelDate `"2026-12-24"` with today `"2026-12-25"`, booking is refused and nothing changes.
- R34-p: Given a one-off ride dated `"2026-12-31"` and travelDate today `"2026-12-25"`, booking is refused and nothing changes.
- R34-q: Given pickupAreaId `"nowhere"`, booking is refused and nothing changes.
- R34-r: Given pickup Bahadurabad (outside r-1's 5 km pickup radius), booking is refused and nothing changes.
- R34-s: Given drop Saddar (outside r-1's 5 km drop radius), booking is refused and nothing changes.
- R34-t: Given a ride from Clifton with 5 km pickup radius and pickup Saddar (exactly 5 km), booking succeeds.
- R34-u: Given that ride and pickup Sea View (about 5.385 km), booking is refused and nothing changes.
- R34-v: Given a refused booking (for example 6 seats), then the input state is unchanged (rides, bookings, seats, users) and no error leaks into state.
- R35-a: Given seeded cash booking b-1, when Sara (`"u-3"`) cancels it, then it is `cancelled`, refundAmount 0, refundStatus `none`, r-1 seatsAvailable returns from 5 to 6 and stays `active`.
- R35-b: Given an online booking of 2 seats on r-1 (total 396), when its passenger cancels, then it is `cancelled`, refundAmount 396, refundStatus `refunded`, and r-1 seatsAvailable returns to 5.
- R35-c: Given r-1 filled to 5 of 5 by a booking (status `full`), when that booking is cancelled, then r-1 is `active` with 5 seats available.
- R35-d: Given booking id `"b-999"`, cancel is refused and nothing changes.
- R35-e: Given b-1, when the driver `"u-1"` tries to cancel, then it is refused and b-1 and r-1 are unchanged.
- R35-f: Given b-1, when another passenger account tries to cancel, then it is refused and b-1 and r-1 are unchanged.
- R35-g: Given b-1, when unknown user `"u-999"` tries to cancel, then it is refused and nothing changes.
- R35-h: Given a cancelled booking, cancelling it again is refused and nothing changes.
- R35-i: Given a cancelled booking, it remains in the bookings history (not deleted).
- R36-a: Given the seeded state, Sara's (`"u-3"`) bookings are `["b-1"]`.
- R36-b: Given a passenger account with no bookings (or unknown id), the answer is `[]`.
- R36-c: Given Sara books another ride later than b-1, her bookings are ordered `["b-2", "b-1"]`.
- R36-d: Given Sara books two more rides with the same now, her bookings are ordered `["b-3", "b-2", "b-1"]`.
- R36-e: Given any state, listings leave it unchanged.
- R37-a: Given the seeded state, Ahmed's (`"u-1"`) driver bookings are `["b-1"]`.
- R37-b: Given the seeded state, Fatima (`"u-2"`) has `[]`.
- R37-c: Given unknown id `"u-999"`, driver bookings are `[]`.
- R37-d: Given Sara books r-2 (Fatima's ride), Fatima's bookings are `["b-2"]` and Ahmed's remain `["b-1"]`.
- R37-e: Given two bookings for Ahmed with the same now, his bookings are ordered `["b-3", "b-2", "b-1"]`.
- R37-f: Given any state, listings leave it unchanged.
- R38-a: Given the seeded state (b-1 confirmed, earning 180), Ahmed's (`"u-1"`) earnings are 180.
- R38-b: Given the seeded state, Fatima's (`"u-2"`) earnings are 0.
- R38-c: Given unknown id `"u-999"`, earnings are 0.
- R38-d: Given Sara's b-1 plus another confirmed booking of 2 seats on r-1, Ahmed's earnings are 180 + 360 = 540.
- R38-e: Given b-1 is cancelled (driver earning 180, cash), Ahmed's earnings are 0 (cancelled counts zero).
- R38-f: Given Sara books r-2 (200), Fatima's earnings are 200 and Ahmed's stay 180.
- R38-g: Given any state, earnings leave it unchanged.
- R39, R40 and R41 are checked by hand in the browser (search filters and results, map and radius display on ride detail, booking form with live quote and radius check, receipt, sign-in prompt, not-found card, bookings list/cancel/refund, driver earnings and bookings section).

## 5. Edge cases
- Pickup or drop exactly at the radius limit is allowed; a tiny floating-point overshoot just above is refused.
- A seat count exactly equal to seats left is allowed and makes the ride `full`; one more is refused.
- A full ride never appears in search and cannot be booked.
- Cancelling a booking on a full ride restores `active` and the seats; cash cancellations refund nothing.
- Platform fee rounds half up: subtotal 45 → fee 5, subtotal 55 → fee 6.
- Online cancellation refunds the full fare total (including the platform fee), not just the subtotal; drivers lose their earning because cancelled bookings are excluded.
- A booking on a date the ride does not run (weekday not chosen, other one-off day) is refused even if the date is today or later.
- The seeded women-only, AC ride r-2 is only returned for women-only searches when the filter is on; women-only is a flag/filter (no gender is stored in accounts).
- Two bookings or searches at the same instant still order deterministically by id.
- A ride whose driver or vehicle is no longer verified disappears from search.

## 6. Not included
- Real payment gateways, wallets, payouts, or real refunds (all mocked).
- Seat selection, multiple rides per booking, or trips with waypoints (search is exact from town to town; pickup/drop are checked against each ride's radius).
- Editing a booking (change date/seats) — cancel and book again instead.
- Driver accepting/declining requests (bookings confirm instantly in the demo).
- In-app chat, phone calls, live GPS tracking, or driver ratings.
- Gender verification for women-only rides; account deletion; admin verification.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How is the platform fee calculated? | 10% of subtotal, rounded to nearest rupee, halves up; added for the passenger; driver earning is the subtotal. |
| What do pickup/drop radii mean? | Endpoint-based: pickup town within pickup radius of the ride's from town, drop town within drop radius of the ride's to town; exact limit allowed. |
| When is a booking confirmed? | Instantly; no driver approval in the demo. |
| Online vs cash? | Online is a mocked paid payment, refund full fare total on cancel; cash is pay on ride, no refund. |
| Who can cancel? | Only the passenger who owns the booking, while confirmed. |
| Do women-only rides restrict who can book? | Women-only is a ride flag and search filter; accounts store no gender, so booking does not block anyone. |
| Is search exact town to town? | Yes for from/to; radius applies to the pickup and drop towns chosen at booking. |
| What does the driver see for a booking? | Passenger name, phone, travel date, pickup/drop towns, seats, fare breakdown, payment method/status, booking status (client decision). |
| When do driver earnings count? | Sum of driver earnings from confirmed bookings only. |

## 8. Change log
- v1 (2026-12-25): first version
