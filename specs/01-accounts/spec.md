# Spec: Accounts, sign-in and demo data

- Feature: 01 Accounts
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Drivers and passengers need separate accounts so a driver only sees driver pages and a passenger only sees passenger pages. The hackathon demo has no real SMS, password or server, so sign-in uses a phone number, a made-up name for new accounts and one fixed demo OTP. Judges can also jump straight into seeded demo accounts or reset the demo.

## 2. User stories
- As a driver, I want to sign in with my phone and role, so that I only see driver tools.
- As a passenger, I want a separate passenger account, so that booking seats is not mixed with my driver profile.
- As a judge, I want demo buttons and a reset button, so that I can try both sides quickly.
- As a privacy-minded user, I want a clear note that this is a demo, so that I never enter real details.

## 3. Rules
- R1: Sign-in takes a phone number and a role (driver or passenger). Spaces and dashes in the phone are ignored; the phone must be 11 digits starting with `03` (for example `0300-1234567` → `03001234567`). Anything else is refused with a clear message and nothing is saved.
- R2: There is one account per phone per role. The same phone may hold a driver account and a passenger account separately. Signing in on the same phone and role returns the existing account and does not change its name.
- R3: A new account needs a name. The name is trimmed and must be 2 to 40 characters inclusive. An existing account signs in even when the name field is empty or different.
- R4: The mock OTP is exactly `1234` (leading/trailing spaces ignored). Any other code is refused before any account or session is saved. The demo OTP is shown on screen; no SMS is sent.
- R5: A successful sign-in sets the session to that account (`userId` and `role`). Signing in again replaces the session.
- R6: Signing out clears the session only; users, profiles, vehicles, rides and bookings stay.
- R7: Access: signed-out visitors are sent to the sign-in page and never see driver or passenger pages. A signed-in driver is sent back to the driver home when opening passenger pages, and a signed-in passenger is sent back to the passenger home when opening driver pages. Every signed-in page shows who is signed in and offers Sign out.
- R8: Seed demo data: two verified drivers (Ahmed Raza `03001234567`, Fatima Noor `03019876543`) with verified vehicles and one active ride each, one passenger (Sara Khan `03007654321`) and one confirmed cash booking by Sara on Ahmed's ride, so Ahmed's ride shows 5 of 6 seats left. Seeded rides: Ahmed `Gulshan-e-Iqbal → Korangi`, daily at `07:30`, 6 seats, PKR 180 per seat, 5 km pickup/drop radius, AC, not women-only; Fatima `North Nazimabad → Clifton`, daily at `08:00`, 6 seats, PKR 200 per seat, 5 km pickup/drop radius, AC and women-only.
- R9: Demo shortcuts: "Demo Driver" signs in the seeded Ahmed account and "Demo Passenger" signs in the seeded Sara account, without typing an OTP. "Reset demo data" replaces all app data with a fresh copy of the seed for today's date and clears the session; no other data is kept.
- R10: All data stays in the browser. The demo is labelled as a demo (mock OTP, mock booking) and no passwords or real details are collected.

## 4. Acceptance criteria
- R1-a: Given `"0300-1234567"`, when the phone is normalized, then the answer is `"03001234567"`.
- R1-b: Given `" 0300 123 4567 "` (spaces), when the phone is normalized, then the answer is `"03001234567"`.
- R1-c: Given `"0300123456"` (10 digits), when normalized, then the answer is `null`.
- R1-d: Given `"030012345678"` (12 digits), when normalized, then the answer is `null`.
- R1-e: Given `"04001234567"` (does not start with 03), when normalized, then the answer is `null`.
- R1-f: Given a sign-in with phone `"12345"` and any role, when sign-in runs, then it is refused with a message and the state has no new user and no session.
- R2-a: Given the seeded driver Ahmed (`03001234567`), when he signs in as driver with a valid OTP, then the returned account is the existing `u-1` and the user count does not grow.
- R2-b: Given seeded driver Ahmed's phone `03001234567`, when a new person signs in as passenger with name `"Ali Khan"`, then a separate passenger account is created with the same phone, and Ahmed's driver account is unchanged.
- R2-c: Given an existing passenger `"Ali Khan"`, when that phone and role sign in again with name `"Other Name"`, then the same account is returned and the stored name stays `"Ali Khan"`.
- R3-a: Given a new phone and role with an empty name, when sign-in runs with OTP `1234`, then it is refused and no user and no session are saved.
- R3-b: Given a new account with name `"A"` (1 character), when sign-in runs, then it is refused.
- R3-c: Given a new account with name `"Al"` (2 characters, the minimum), when sign-in runs, then it succeeds and the name is `"Al"`.
- R3-d: Given a new account with a 40-character name (the maximum), when sign-in runs, then it succeeds.
- R3-e: Given a new account with a 41-character name (one over the limit), when sign-in runs, then it is refused and nothing is saved.
- R3-f: Given a new account with name `"  Ali  "`, when sign-in runs, then the stored name is `"Ali"`.
- R4-a: Given a new phone and a valid name, when sign-in runs with OTP `"1233"`, then it is refused, no user is created and no session is set.
- R4-b: Given a new phone and a valid name, when sign-in runs with OTP `"1234"`, then it succeeds, the user is stored and the session is set.
- R4-c: Given `" 1234 "` and `"1234"`, when the OTP is checked, then both are valid.
- R4-d: Given `"1233"`, `""` or `"12345"`, when the OTP is checked, then all are invalid.
- R5-a: Given a successful passenger sign-in, when it finishes, then the session is exactly `{ userId, role: "passenger" }` for that user.
- R5-b: Given two accounts, when the second signs in, then the session points to the second account only.
- R6-a: Given a signed-in user, when they sign out, then the session is `null` and all users, rides and bookings are unchanged.
- R8-a: Given the seed for `2026-12-25`, then there are 3 users: `u-1` Ahmed Raza (driver, `03001234567`), `u-2` Fatima Noor (driver, `03019876543`), `u-3` Sara Khan (passenger, `03007654321`).
- R8-b: Given the seed for `2026-12-25`, then there are 2 verified drivers, 2 verified vehicles and 2 rides; ride `r-1` has 6 total and 5 available seats (`Gulshan-e-Iqbal` → `Korangi`, `07:30`, PKR 180, radii 5/5, AC), ride `r-2` has 6 total and 6 available seats (`North Nazimabad` → `Clifton`, `08:00`, PKR 200, radii 5/5, AC, women-only).
- R8-c: Given the seed for `2026-12-25`, then Sara has 1 confirmed cash booking on ride `r-1` for 1 seat with total PKR 198.
- R9-a: Given any state, when the demo driver shortcut is used, then Ahmed (`u-1`) is signed in as driver.
- R9-b: Given any state, when the demo passenger shortcut is used, then Sara (`u-3`) is signed in as passenger.
- R9-c: Given a changed state (for example after a booking), when reset demo data runs, then a fresh seed for the same day is returned with no session, and changing the old state does not change the new one.
- R7 and R10 are checked by hand in the browser (redirects, header, demo labels); they have no pure rule to unit test beyond the session functions in R5 and R6.

## 5. Edge cases
- Phone typed with spaces, dashes, or on both sides: normalized before matching.
- Same phone used as driver and as passenger: two separate accounts, two separate sessions (only one signed in at a time).
- Existing user types a different name: ignored, stored name unchanged.
- OTP wrong on a new account: refused before the account is created.
- Reset while signed in: session cleared, seed restored.
- Seed "today" comes from the device's local date at reset time; passing a fixed date makes tests repeatable.

## 6. Not included
- Real SMS, passwords, email, OTP limits, rate limiting or account deletion.
- A driver account editing driver details (feature 02 owns registration).
- Changing roles on an existing account; sign out and sign in with the other role instead.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Separate role selection or role from phone? | Separate "I'm a Driver" / "I'm a Passenger" choice; separate accounts per role (answered in planning). |
| Should same phone work for both roles? | Yes, one account per phone per role. |
| Mock OTP value? | `1234`, shown on screen for the demo. |
| Demo shortcuts? | Quick Demo Driver / Demo Passenger buttons plus Reset demo data. |
| Who is the demo passenger? | Sara Khan `03007654321`, seeded with one cash booking. |

## 8. Change log
- v1 (2026-12-25): first version
