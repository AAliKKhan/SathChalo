# Tasks: Driver registration and verification

- Plan: specs/02-driver-registration/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11–R17): Write the tests for every acceptance criterion in `tests/02-driver-registration.test.ts` and add contract stubs that throw "Not built yet" | Files: tests/02-driver-registration.test.ts, lib/sathchalo.ts | Done when: `npm test` runs and every new test fails with "Not built yet"
- [ ] 2 (R11): Build `maskCnic` (13 digits cleaned, `42101-*******-1`) | Files: lib/sathchalo.ts | Done when: R11-a to R11-f pass
- [ ] 3 (R12, R13, R14): Build `normalizeLicense`, `normalizePlate` and the vehicle field/seat checks | Files: lib/sathchalo.ts | Done when: R12-a to R14-e pass
- [ ] 4 (R15): Build `registerDriver` with role, existing-profile, CNIC, license, vehicle and duplicate-plate refusals, saving only masked CNIC + pending profile + unverified vehicle | Files: lib/sathchalo.ts | Done when: R11-g, R12-h, R13-a to R13-k and R15-a to R15-d pass
- [ ] 5 (R16, R17): Build `verifyDriver`, `driverForUser`, `vehicleForDriver` and `canPublishRides` | Files: lib/sathchalo.ts | Done when: R16-a to R17-e pass and the whole suite is green
- [ ] 6: Add store actions `registerDriver` and `verifyDriver`; build `/driver/register` (form, mock uploads, Checking step, pending return, verified skip) and the dashboard shell | Files: lib/store.ts, app/driver/register/page.tsx, app/driver/dashboard/page.tsx | Done when: `npm run build` passes; by hand a new driver registers, sees Checking, lands verified on the dashboard, reloading a pending driver offers Complete demo verification, and a verified driver skips the form (R18)
- [ ] Last: run `npm test` and `npm run build`, finish by-hand checks, set the spec status to Done | Done when: both are green and every check passes
