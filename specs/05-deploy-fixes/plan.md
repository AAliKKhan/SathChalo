# Plan: Deploy fixes

- Spec: specs/05-deploy-fixes/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep the fixes small and inside the existing files. Add a private pure date helper in `lib/sathchalo.ts` to step back one calendar day and use it in `createSeedState` for the seed timestamps. Update `components/RouteMap.tsx` to skip duplicate pickup/drop markers and labels and to give labels a stroke halo. Remove the role-based action link from the `/search` page head. Write the new rule tests first, then implement, then rebuild and re-run the headless browser pass on production.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/05-deploy-fixes/*` | New | Spec, plan, tasks |
| `tests/05-deploy-fixes.test.ts` | New | R42-a..d tests |
| `tests/04-search-book.test.ts` | Changed | R35-a expected seeded booking createdAt follows R42 |
| `lib/sathchalo.ts` | Changed | `previousDayISO` helper + seed timestamps (R42) |
| `components/RouteMap.tsx` | Changed | No duplicate pickup/drop markers/labels, text halo (R43) |
| `app/search/page.tsx` | Changed | Remove duplicate page-head action (R44) |
| `app/bookings/page.tsx` | Changed | Cancelled receipt total wording (R45) |
| `app/driver/dashboard/page.tsx` | Changed | Cancelled booking shows not earned and refund (R45) |
| `app/page.tsx` | Changed | Landing card title and copy (R45) |

## 3. Data
Seed timestamps become:
- drivers `d-1`, `d-2` `verifiedAt`: previous day `T18:00:00.000Z`
- rides `r-1`, `r-2` `createdAt`: previous day `T18:00:00.000Z`
- booking `b-1` `createdAt`: previous day `T18:30:00.000Z`

## 4. Functions
- `previousDayISO(dateISO: string): string` (module-private, pure): parses `YYYY-MM-DD` as UTC, subtracts one day with `setUTCDate`, formats back with zero padding. Invalid input returns input.
- `createSeedState(today)` uses `const seedDay = previousDayISO(today)` for the timestamps above.

## 5. Screens
- Ride detail map: pickup marker/label drawn only when `pickupAreaId` differs from both route towns; drop marker/label only when `dropAreaId` differs from both route towns. Text elements get `paintOrder="stroke"`, white stroke and rounded joins.
- Search page: remove the right-hand role-based link from `.page-head`.
- Bookings page: cancelled receipt total uses refunded/nothing-charged wording and amount; confirmed totals unchanged.
- Driver dashboard booking side: confirmed rows show "You earn"; cancelled rows show "Not earned — cancelled" plus refund when refunded.
- Landing feature card: retitle "Full bookings can cancel" to "Cancel to free the seats" and clarify copy.

## 6. Test plan
- `tests/05-deploy-fixes.test.ts`: R42-a (seed timestamp fields), R42-b (new booking sorts before b-1 for passenger and driver), R42-c (new ride sorts before r-1), R42-d (year and leap-day rollover).
- `tests/04-search-book.test.ts` R35-a: expected b-1 createdAt updated to `"2026-12-24T18:30:00.000Z"`.
- `npm test`, `npm run build`, deploy production, headless Edge CDP full flow with screenshots, verify R43/R44 visually.

## 7. Risks
- Existing tests that assert seed timestamps need the R42 change; only R35-a does.
- Map label changes must still show circles and town markers; check default and NIPA selections.
