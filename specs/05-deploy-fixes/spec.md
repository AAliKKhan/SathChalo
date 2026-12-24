# Spec: Deploy fixes (seed order, map labels, header)

- Feature: 05 Deploy fixes
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
After deploying to Vercel, a first pass in a real browser found three demo problems. Seeded timestamps on "today" are later than the actual clock in Karachi early in the day, so a booking or ride just created does not appear first in newest-first lists. On the ride map, the pickup and drop labels repeat and overlap the town labels when the passenger keeps the default towns. The search page header repeats a navigation action that is already in the top bar.

## 2. User stories
- As a demo passenger or driver, I want what I just booked or published to appear at the top of newest-first lists, so that the demo does not look out of order at any hour on the demo day.
- As a passenger checking the map, I want town and pickup/drop labels readable and not repeated, so that I can see the radius circles clearly.
- As any visitor, I want one clear set of navigation actions, so that the search page does not show the same link twice.

## 3. Rules
- R42: Seed timestamps: seeded verification times and ride timestamps are placed at 18:00 UTC on the calendar day before the seed date, and the seeded booking at 18:30 UTC on that previous day. All other seed fields stay the same. This keeps the seed before any moment of the seed day in Karachi time, so items created on the seed day sort ahead in newest-first lists.
- R43: Ride map labels: when the chosen pickup town is either of the ride's route towns, no separate pickup marker or pickup label is drawn; when the chosen drop town is either route town, no separate drop marker or drop label is drawn. All text drawn over the map has a white halo so it stays readable over the route line and circles.
- R44: Search header: the search page header does not repeat navigation links that are already in the top bar; only the page title, lead and filters remain.
- R45: Cancelled money wording: on the passenger bookings list, a cancelled booking's receipt total reads "Refunded" with the refunded total for online bookings, or "Cancelled · nothing charged" with PKR 0 for cash bookings. On the driver dashboard a cancelled booking shows "Not earned — cancelled" (plus the refunded total for online bookings) instead of "You earn". The landing feature card reads "Cancel to free the seats" instead of "Full bookings can cancel".

## 4. Acceptance criteria
- R42-a: Given a seed for `2026-12-25`, then both seeded drivers' `verifiedAt` and both seeded rides' `createdAt` are `"2026-12-24T18:00:00.000Z"`, and seeded booking `b-1` has `createdAt: "2026-12-24T18:30:00.000Z"`.
- R42-b: Given the seed for `2026-12-25` and Sara books 1 seat on `r-1` with `now` `"2026-12-25T04:00:00.000Z"` (earlier than the old seed booking time), her bookings are newest first as `["b-2", "b-1"]`; Ahmed's driver bookings are also `["b-2", "b-1"]`.
- R42-c: Given the seed for `2026-12-25` and Ahmed publishes a valid ride with `now` `"2026-12-25T04:00:00.000Z"` (earlier than the old seed ride time), his rides are newest first as `["r-3", "r-1"]`.
- R42-d: Given the day before a date, when the date is `"2026-01-01"`, then the previous day is `"2025-12-31"`; for `"2024-03-01"`, the previous day is `"2024-02-29"` (leap year).
- R43, R44 and R45 are checked by hand in the browser (map on `/rides/r-1` with default towns shows one label per town and no duplicate pickup/drop label; choosing NIPA shows one pickup label; `/search` header shows no duplicate My bookings or Dashboard link; cancelled rows show refund/not-earned wording and the landing card has the new title).

## 5. Edge cases
- Seed date at month or year start or on a leap day steps back correctly.
- A seed booking's `travelDate` stays the seed date; only timestamps move to the previous evening.
- Map with pickup or drop equal to its route town still shows radius circles and the town markers.

## 6. Not included
- No changes to business rules, fares, radii, booking, cancellation, search filters or earnings.
- No new pages or packages.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should seed timestamps be relative to the real clock or the seed date? | Fixed relative to the seed date so tests stay repeatable. |

## 8. Change log
- v1 (2026-12-25): first version after Vercel browser pass.
