# Tasks: Accounts, sign-in and demo data

- Plan: specs/01-accounts/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1–R6, R8, R9): Write the 28 tests in `tests/01-accounts.test.ts` against the contract and add contract stubs that throw "Not built yet" | Files: tests/01-accounts.test.ts, lib/sathchalo.ts | Done when: `npm test` runs and every new test fails with "Not built yet"
- [x] 2 (R1–R4): Build `normalizePhone`, `isOtpValid` and `login` (role, phone, name, OTP, session) | Files: lib/sathchalo.ts | Done when: R1-a to R4-d tests pass
- [x] 3 (R5, R6): Build `logout` and session handling | Files: lib/sathchalo.ts | Done when: R5-a, R5-b and R6-a pass
- [x] 4 (R8, R9): Build `emptyState`, `createSeedState` and `demoLogin` with the demo accounts, rides and booking | Files: lib/sathchalo.ts, lib/areas.ts | Done when: R8-a to R9-c pass and the whole suite is green
- [x] 5: Scaffold Next.js + TypeScript + plain CSS shell, `lib/store.ts` with localStorage persistence, reset and mutation wrappers, Navbar with user and Sign out, guard hook | Files: package.json, tsconfig.json, next.config.ts, vitest.config.ts, app/, components/, lib/store.ts | Done when: `npm run build` passes and the app boots on http://localhost:3000
- [x] 6 (R7, R10): Build `/login` with role tabs, phone/name, OTP step, demo shortcuts, reset button and demo labels; wire redirects after sign-in | Files: app/login/page.tsx, components/RoleGate.tsx | Done when: by hand, signed-out guarded pages go to `/login`, Demo Driver lands on the driver home, Demo Passenger lands on the passenger home, wrong-role redirects work, header shows the user and Sign out, reset restores seed (R7, R10)
- [x] Last: run `npm test` and `npm run build`, finish by-hand checks, set the spec status to Done | Done when: both are green and every check passes
