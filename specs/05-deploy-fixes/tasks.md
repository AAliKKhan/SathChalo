# Tasks: Deploy fixes

- Plan: specs/05-deploy-fixes/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R42): Add `tests/05-deploy-fixes.test.ts` for R42-a..d and update R35-a's seed booking timestamp expectation | Files: tests/05-deploy-fixes.test.ts, tests/04-search-book.test.ts | Done when: `npm test` runs and the new R42 tests fail on the old seed
- [x] 2 (R42): Add the previous-day helper and use it for seed verification, ride and booking timestamps | Files: lib/sathchalo.ts | Done when: R42-a..d and R35-a pass and the whole suite is green
- [x] 3 (R43): Remove duplicate pickup/drop markers and labels when they match the route towns and add a white halo to map text | Files: components/RouteMap.tsx | Done when: map renders cleanly for default towns and NIPA pickup
- [x] 4 (R44): Remove the duplicate role action from the search page header | Files: app/search/page.tsx | Done when: `/search` header shows title and lead only
- [x] 5 (R45): Clarify cancelled totals/earnings wording and the landing card title | Files: app/bookings/page.tsx, app/driver/dashboard/page.tsx, app/page.tsx | Done when: cancelled online shows refunded total, cancelled cash shows nothing charged, driver cancelled rows say not earned, landing card reads Cancel to free the seats
- [x] Last: run `npm test` and `npm run build`, deploy to production, run the headless browser flow with screenshots, set spec status to Done | Done when: both commands green, all routes 200, R43/R44 confirmed by screenshot
