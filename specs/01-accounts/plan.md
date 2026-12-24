# Plan: Accounts, sign-in and demo data

- Spec: specs/01-accounts/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Create the Next.js (App Router) TypeScript app shell with plain CSS in `app/globals.css`. Keep all account rules as pure functions in `lib/sathchalo.ts` (no React, no browser APIs). A client store in `lib/store.ts` wires `localStorage` (key `sathchalo:v1`) and React state to those rules. The sign-in page collects role, phone, name and the demo OTP, and provides demo shortcuts and reset. A client guard hook keeps driver and passenger pages behind the right role, and the navbar shows the signed-in user plus Sign out. All app data is seeded for the demo so both sides look alive.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.github/workflows/tests.yml` | New | Project setup, `npm test` (Vitest) and CI |
| `lib/areas.ts` | New | 20 Karachi areas with km coordinates |
| `lib/sathchalo.ts` | New | Types, constants and pure account rules (R1–R6, R8, R9) |
| `tests/01-accounts.test.ts` | New | One Vitest test per acceptance criterion |
| `lib/store.ts` | New | localStorage persistence + React hook + mutation wrappers |
| `components/RoleGate.tsx` | New | `useRequireRole` hook and loading state (R7) |
| `components/Navbar.tsx` | New | Brand, role links, signed-in user and Sign out (R7) |
| `components/icons.tsx` | New | Inline SVG icons |
| `app/layout.tsx`, `app/globals.css`, `app/page.tsx` | New | Root layout, design system CSS, placeholder landing |
| `app/login/page.tsx` | New | Role tabs, phone/name, OTP step, demo buttons, reset |
| `AGENTS.md` | Checked | Contract names match the code |

## 3. Data
```ts
AppState = { version: 1, users, drivers, vehicles, rides, bookings, session }
User = { id: 'u-1', role: 'driver' | 'passenger', name: 'Ahmed Raza', phone: '03001234567' }
Session = { userId: 'u-1', role: 'driver' }
```
Seed (`createSeedState(today)`): 3 users, 2 verified drivers, 2 verified vehicles, 2 daily rides, 1 confirmed cash booking. Stored shape example: `localStorage["sathchalo:v1"] = JSON.stringify(state)`. Unknown/corrupt saved JSON or a different `version` falls back to a fresh seed.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `normalizePhone(input)` | string | `string \| null` | R1 |
| `isOtpValid(code)` | string | boolean | R4 |
| `login(state, { role, phone, name?, otp, now? })` | state + sign-in form | `Result<User>` | R1–R5 |
| `logout(state)` | state | new state with `session: null` | R6 |
| `emptyState()` | none | clean state | — |
| `createSeedState(today)` | ISO date string | seeded state | R8 |
| `demoLogin(state, role)` | state, role | `Result<User>` | R9 |
| `userById(state, userId)` | state, id | `User \| undefined` | — |

## 5. Screens
- `/` placeholder landing with CTA to `/login`.
- `/login`: heading, Driver/Passenger role tabs, phone and name fields, "Send demo OTP" step showing the demo hint `1234`, OTP field, Sign in button, error alerts. Side panel: Demo Driver (Ahmed Raza), Demo Passenger (Sara Khan), Reset demo data, and a note that all data stays in this browser and nothing is real.
- After sign-in: driver → `/driver/register` (not built yet) ; passenger → `/search` (not built yet).
- Navbar: brand, role links, user name + role badge, Sign out.
- Redirect checks (R7): signed-out on a guarded page → `/login`; wrong role → own home.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `"R1-a: phone with a dash is normalized"` | R1-a | `tests/01-accounts.test.ts` |
| `"R1-b: phone with spaces and padding is normalized"` | R1-b | `tests/01-accounts.test.ts` |
| `"R1-c: 10-digit phone is refused"` | R1-c | `tests/01-accounts.test.ts` |
| `"R1-d: 12-digit phone is refused"` | R1-d | `tests/01-accounts.test.ts` |
| `"R1-e: phone not starting with 03 is refused"` | R1-e | `tests/01-accounts.test.ts` |
| `"R1-f: sign-in with an invalid phone changes nothing"` | R1-f | `tests/01-accounts.test.ts` |
| `"R2-a: existing driver signs in to the same account"` | R2-a | `tests/01-accounts.test.ts` |
| `"R2-b: same phone as passenger gets a separate account"` | R2-b | `tests/01-accounts.test.ts` |
| `"R2-c: existing account ignores a different name"` | R2-c | `tests/01-accounts.test.ts` |
| `"R3-a: new account with empty name is refused"` | R3-a | `tests/01-accounts.test.ts` |
| `"R3-b: 1-character name is refused"` | R3-b | `tests/01-accounts.test.ts` |
| `"R3-c: 2-character name is accepted"` | R3-c | `tests/01-accounts.test.ts` |
| `"R3-d: 40-character name is accepted"` | R3-d | `tests/01-accounts.test.ts` |
| `"R3-e: 41-character name is refused"` | R3-e | `tests/01-accounts.test.ts` |
| `"R3-f: name is stored trimmed"` | R3-f | `tests/01-accounts.test.ts` |
| `"R4-a: wrong OTP is refused and saves nothing"` | R4-a | `tests/01-accounts.test.ts` |
| `"R4-b: demo OTP 1234 signs in a new account"` | R4-b | `tests/01-accounts.test.ts` |
| `"R4-c: OTP 1234 with spaces is valid"` | R4-c | `tests/01-accounts.test.ts` |
| `"R4-d: other OTP codes are invalid"` | R4-d | `tests/01-accounts.test.ts` |
| `"R5-a: sign-in sets session with user and role"` | R5-a | `tests/01-accounts.test.ts` |
| `"R5-b: second sign-in replaces the session"` | R5-b | `tests/01-accounts.test.ts` |
| `"R6-a: sign out clears only the session"` | R6-a | `tests/01-accounts.test.ts` |
| `"R8-a: seed has the three demo users"` | R8-a | `tests/01-accounts.test.ts` |
| `"R8-b: seed has verified drivers, vehicles and both rides"` | R8-b | `tests/01-accounts.test.ts` |
| `"R8-c: seed has Sara's confirmed cash booking"` | R8-c | `tests/01-accounts.test.ts` |
| `"R9-a: demo driver shortcut signs in Ahmed"` | R9-a | `tests/01-accounts.test.ts` |
| `"R9-b: demo passenger shortcut signs in Sara"` | R9-b | `tests/01-accounts.test.ts` |
| `"R9-c: reset returns a fresh seed with no session"` | R9-c | `tests/01-accounts.test.ts` |

R7 (redirects, header) and R10 (demo labels) are checked by hand in the browser before the pull request.

## 7. Risks
- Hydration mismatch reading localStorage during render: the store returns `null` until mounted, then loads; pages show a loading state until hydrated.
- Seed date drift: tests pass a fixed date `2026-12-25`; the app passes the device's local date.
- Guard redirect loops: signed-out users always go to `/login`; `/login` sends signed-in users to their own home.
- Corrupt saved data: parse guarded by try/catch and version check, falls back to seed.
