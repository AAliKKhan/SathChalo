# Tasks: Publish and manage rides

- Plan: specs/03-rides/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R19–R27): Write the tests for every acceptance criterion in `tests/03-rides.test.ts` and add contract stubs that throw "Not built yet" | Files: tests/03-rides.test.ts, lib/sathchalo.ts | Done when: `npm test` runs and every new test fails with "Not built yet"
- [x] 2 (R19–R21): Build `isValidDateISO`, `weekdayOf` and `matchesDate` | Files: lib/sathchalo.ts | Done when: R19-a to R21-l pass
- [x] 3 (R22–R23): Build `publishRide` validation for eligibility, areas, schedule, days, one-off date and time | Files: lib/sathchalo.ts | Done when: R22-a to R23-r pass
- [x] 4 (R24–R27): Add seats/fare/radii/flags validation, ride creation (next id, seatsAvailable, createdAt), `rideById`, `ridesForDriver` and `describeSchedule` | Files: lib/sathchalo.ts | Done when: R24-a to R27-e pass and the whole suite is green
- [x] 5 (R28): Add the `publishRide` store action, `components/RideCard.tsx` and `/driver/rides/new` (eligibility gate, full form, day chips, errors, redirect to dashboard) | Files: lib/store.ts, components/RideCard.tsx, app/driver/rides/new/page.tsx | Done when: `npm run build` passes and by hand a verified driver publishes a weekdays ride, a one-off ride and sees rule errors in the alert
- [x] 6 (R29): Expand `/driver/dashboard` with stats, "My rides" newest first using `RideCard`, and the empty state; remove the placeholder shell | Files: app/driver/dashboard/page.tsx | Done when: `npm run build` passes and by hand the new rides appear first, badges/status show, another driver's rides never appear, and an empty driver sees the empty state
- [x] Last: run `npm test` and `npm run build`, finish by-hand checks, set the spec status to Done | Done when: both are green and every check passes (tick on docs/readme)
