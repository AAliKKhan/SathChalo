# Plan: Driver registration and verification

- Spec: specs/02-driver-registration/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Add pure rules to `lib/sathchalo.ts` for masking/normalizing inputs, registering a driver profile + vehicle and verifying them. The store gets two new wrappers (`registerDriver`, `verifyDriver`) that fill `now` and commit the returned state. The registration page is a guarded driver page with two cards (your details, your vehicle), mock upload inputs that only read the file name, and a simulated "Checking documents…" step that calls `verifyDriver` after a short animation. A pending account sees a "Complete demo verification" card instead of the form. A small driver dashboard shell shows the verified identity and leads to publishing (feature 03).

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/02-driver-registration/*` | New | Spec, plan, tasks |
| `lib/sathchalo.ts` | Changed | R11–R17 rules |
| `tests/02-driver-registration.test.ts` | New | One test per acceptance criterion |
| `lib/store.ts` | Changed | `registerDriver`, `verifyDriver` actions |
| `app/driver/register/page.tsx` | New | Registration form, mock uploads, verifying animation, pending return |
| `app/driver/dashboard/page.tsx` | New | Driver dashboard shell with verified identity and publish link |
| `AGENTS.md` | Checked | Section 10 already lists these functions |

## 3. Data
- `DriverProfile = { id: 'd-1', userId: 'u-1', cnicMasked: '42101-*******-1', licenseNo: 'KHI-DL-44121', status: 'pending' | 'verified', verifiedAt?: ISO string }`
- `Vehicle = { id: 'v-1', driverId: 'u-1', make: 'Toyota', model: 'Corolla', color: 'White', plate: 'AKN-421', seats: 6, verified: false | true }`
- Only `cnicMasked` is stored. The raw CNIC exists only as a local variable inside `maskCnic`/`registerDriver`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | string | `string \| null` (`42101-*******-1`) | R11 |
| `normalizeLicense(value)` | string | `string \| null` | R12 |
| `normalizePlate(value)` | string | `string \| null` | R13 |
| `registerDriver(state, { userId, cnic, licenseNo, vehicle, now? })` | state + form | `Result<{ driver, vehicle }>` | R11–R15 |
| `verifyDriver(state, userId, now?)` | state, driver user id | `Result<{ driver, vehicle }>` | R16 |
| `driverForUser(state, userId)` | state, user id | `DriverProfile \| undefined` | — |
| `vehicleForDriver(state, driverId)` | state, driver user id | `Vehicle \| undefined` | — |
| `canPublishRides(state, userId)` | state, user id | boolean | R17 |

## 5. Screens
- `/driver/register` (guarded driver):
  - If verified: short card "You are already verified" with a button to the dashboard.
  - If pending: "Verification pending" card with a "Complete demo verification" button that runs the checking step and then verifies.
  - Otherwise the form: CNIC, license number; vehicle make, model, color, plate, seats (2–6); CNIC photo and license photo mock upload boxes labelled "simulated"; Submit button. Errors from the rules show in an alert. Success → "Checking documents…" (progress animation, 1.4s) → `verifyDriver` → redirect to `/driver/dashboard`.
  - Demo note: uploads are simulated; the full CNIC is never stored or shown, only `42101-*******-1`.
- `/driver/dashboard` (guarded driver): header with driver name + Verified badge (or Pending), masked CNIC, license, vehicle card, "Publish a ride" button, pending verification action when needed.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `"R11-a: 13-digit CNIC is masked"` | R11-a | `tests/02-driver-registration.test.ts` |
| `"R11-b: dashed CNIC is masked"` | R11-b | `tests/02-driver-registration.test.ts` |
| `"R11-c: CNIC with spaces is masked"` | R11-c | `tests/02-driver-registration.test.ts` |
| `"R11-d: 12-digit CNIC is refused"` | R11-d | `tests/02-driver-registration.test.ts` |
| `"R11-e: 14-digit CNIC is refused"` | R11-e | `tests/02-driver-registration.test.ts` |
| `"R11-f: CNIC with a letter is refused"` | R11-f | `tests/02-driver-registration.test.ts` |
| `"R11-g: registration stores only the masked CNIC"` | R11-g | `tests/02-driver-registration.test.ts` |
| `"R12-a: license is trimmed and uppercased"` | R12-a | `tests/02-driver-registration.test.ts` |
| `"R12-b: 4-character license is refused"` | R12-b | `tests/02-driver-registration.test.ts` |
| `"R12-c: 5-character license is accepted"` | R12-c | `tests/02-driver-registration.test.ts` |
| `"R12-d: 20-character license is accepted"` | R12-d | `tests/02-driver-registration.test.ts` |
| `"R12-e: 21-character license is refused"` | R12-e | `tests/02-driver-registration.test.ts` |
| `"R12-f: license with an inner space is refused"` | R12-f | `tests/02-driver-registration.test.ts` |
| `"R12-g: license with an underscore is refused"` | R12-g | `tests/02-driver-registration.test.ts` |
| `"R12-h: bad license saves no profile or vehicle"` | R12-h | `tests/02-driver-registration.test.ts` |
| `"R13-a: empty vehicle make is refused"` | R13-a | `tests/02-driver-registration.test.ts` |
| `"R13-b: 30-character model is accepted"` | R13-b | `tests/02-driver-registration.test.ts` |
| `"R13-c: 31-character color is refused"` | R13-c | `tests/02-driver-registration.test.ts` |
| `"R13-d: plate is trimmed and uppercased"` | R13-d | `tests/02-driver-registration.test.ts` |
| `"R13-e: 3-character plate is refused"` | R13-e | `tests/02-driver-registration.test.ts` |
| `"R13-f: 4-character plate with letter and digit is accepted"` | R13-f | `tests/02-driver-registration.test.ts` |
| `"R13-g: 10-character plate is accepted"` | R13-g | `tests/02-driver-registration.test.ts` |
| `"R13-h: 11-character plate is refused"` | R13-h | `tests/02-driver-registration.test.ts` |
| `"R13-i: plate without a digit is refused"` | R13-i | `tests/02-driver-registration.test.ts` |
| `"R13-j: plate without a letter is refused"` | R13-j | `tests/02-driver-registration.test.ts` |
| `"R13-k: duplicate plate is refused and saves nothing"` | R13-k | `tests/02-driver-registration.test.ts` |
| `"R14-a: 1 seat is refused"` | R14-a | `tests/02-driver-registration.test.ts` |
| `"R14-b: 2 seats is accepted"` | R14-b | `tests/02-driver-registration.test.ts` |
| `"R14-c: 6 seats is accepted"` | R14-c | `tests/02-driver-registration.test.ts` |
| `"R14-d: 7 seats is refused"` | R14-d | `tests/02-driver-registration.test.ts` |
| `"R14-e: fractional seats are refused"` | R14-e | `tests/02-driver-registration.test.ts` |
| `"R15-a: unknown user cannot register"` | R15-a | `tests/02-driver-registration.test.ts` |
| `"R15-b: passenger account cannot register a vehicle"` | R15-b | `tests/02-driver-registration.test.ts` |
| `"R15-c: already registered driver is refused"` | R15-c | `tests/02-driver-registration.test.ts` |
| `"R15-d: valid registration creates pending driver and vehicle"` | R15-d | `tests/02-driver-registration.test.ts` |
| `"R16-a: verification verifies driver and vehicle"` | R16-a | `tests/02-driver-registration.test.ts` |
| `"R16-b: verifying a verified driver is refused"` | R16-b | `tests/02-driver-registration.test.ts` |
| `"R16-c: verifying an unknown user is refused"` | R16-c | `tests/02-driver-registration.test.ts` |
| `"R16-d: verifying a driver without a profile is refused"` | R16-d | `tests/02-driver-registration.test.ts` |
| `"R17-a: verified driver can publish"` | R17-a | `tests/02-driver-registration.test.ts` |
| `"R17-b: pending driver cannot publish"` | R17-b | `tests/02-driver-registration.test.ts` |
| `"R17-c: driver without a profile cannot publish"` | R17-c | `tests/02-driver-registration.test.ts` |
| `"R17-d: passenger cannot publish"` | R17-d | `tests/02-driver-registration.test.ts` |
| `"R17-e: unknown account cannot publish"` | R17-e | `tests/02-driver-registration.test.ts` |

R18 is checked by hand in the browser before the pull request.

## 7. Risks
- Double submit during the checking animation: disable the submit button while verifying.
- Pending state after reload: register page handles pending with a complete-verification action, so a reload never dead-ends.
- Raw CNIC leaking into storage: only `cnicMasked` is returned from `maskCnic`; a test serializes the whole state and checks the raw digits are absent.
- Simulated uploads could look real: copy says "simulated" beside both upload boxes and nothing is read from the files.
