# Spec: Driver registration and verification

- Feature: 02 Driver registration
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
A passenger must be able to trust that the person driving has been checked. A driver signs up with a phone account, then registers his CNIC, license and car. The CNIC is only ever kept masked, the plate is normalized, and the vehicle is marked verified only after the demo verification step passes. Unverified drivers cannot publish rides.

## 2. User stories
- As a driver, I want to register my details and car once, so that my profile shows a verified badge and I can publish rides.
- As a driver, I want my CNIC never shown in full, so that my identity stays safe.
- As a passenger, I want only verified drivers and verified vehicles on rides, so that I can trust who is driving.
- As a judge, I want the verification to look real (mock upload, "Checking…" step, badges), so that the trust layer is easy to see in the demo.

## 3. Rules
- R11: CNIC handling: the input may contain spaces or dashes; after removing them it must be exactly 13 digits. The only stored/output form is masked as the first 5 digits, seven asterisks and the last digit joined by dashes (`42101-*******-1`). An invalid CNIC is refused and the full CNIC is never saved in app state.
- R12: License number is trimmed and uppercased. It must be 5 to 20 characters inclusive and contain only letters A–Z, digits 0–9 and dashes. Anything else is refused.
- R13: Vehicle details: make, model and color are trimmed and each must be non-empty and at most 30 characters. The plate is trimmed and uppercased, must be 4 to 10 characters inclusive of only letters A–Z, digits 0–9 and dashes, and must contain at least one letter and at least one digit. A plate already used by any vehicle (ignoring case and spaces) is refused.
- R14: Vehicle seats must be a whole number from 2 to 6 inclusive.
- R15: Registering requires an existing account with role driver that has no driver profile yet. A successful registration creates a driver profile with status `pending` and the vehicle with `verified: false`; only the masked CNIC and normalized license are stored. Refusals (unknown user, passenger account, already registered, bad CNIC/license/vehicle) save nothing.
- R16: Demo verification: a pending driver profile can be verified once. Verification sets the profile status to `verified`, records `verifiedAt`, and sets the vehicle `verified` to true. Verifying an already-verified driver, a driver without a profile, or an unknown user is refused and nothing changes.
- R17: Publishing eligibility: only a driver account with a verified driver profile and a verified vehicle may publish rides. Everyone else (pending profile, no profile, passenger, unknown account) is not eligible.
- R18: Screens: the registration page collects CNIC, license and the car with mock upload boxes (simulated files, nothing is really uploaded). Submitting runs a short "Checking documents…" step and then verifies the profile. A pending driver who comes back sees a "Complete demo verification" action instead. Verified drivers skip registration and go to the dashboard. No full CNIC is ever displayed.

## 4. Acceptance criteria
- R11-a: Given `"4210112345671"` (13 digits), when masked, then the answer is `"42101-*******-1"`.
- R11-b: Given `"42101-1234567-1"` (dashes), when masked, then the answer is `"42101-*******-1"`.
- R11-c: Given `" 42101 1234567 1 "` (spaces), when masked, then the answer is `"42101-*******-1"`.
- R11-d: Given `"421011234567"` (12 digits), when masked, then the answer is `null`.
- R11-e: Given `"42101123456789"` (14 digits), when masked, then the answer is `null`.
- R11-f: Given `"42101-1234567-X"` (letter), when masked, then the answer is `null`.
- R11-g: Given a valid registration with CNIC `"4210112345671"`, when registration succeeds, then the profile shows `"42101-*******-1"` and the saved state text does not contain `"4210112345671"`.
- R12-a: Given `" khi-dl-12345 "`, when normalized, then the answer is `"KHI-DL-12345"`.
- R12-b: Given `"AB12"` (4 characters), when normalized, then the answer is `null`.
- R12-c: Given `"AB123"` (5 characters, the minimum), when normalized, then the answer is `"AB123"`.
- R12-d: Given a 20-character license (the maximum), when normalized, then it is accepted.
- R12-e: Given a 21-character license, when normalized, then the answer is `null`.
- R12-f: Given `"AB 123"` (inner space), when normalized, then the answer is `null`.
- R12-g: Given `"AB_123"` (underscore), when normalized, then the answer is `null`.
- R12-h: Given a registration with license `"AB"`, when registration runs, then it is refused and no driver profile or vehicle is saved.
- R13-a: Given empty make `"   "`, when registration runs, then it is refused and nothing is saved.
- R13-b: Given a 30-character model (the maximum), when registration runs, then it is accepted.
- R13-c: Given a 31-character color, when registration runs, then it is refused and nothing is saved.
- R13-d: Given `"akn-421"`, when the plate is normalized, then the answer is `"AKN-421"`.
- R13-e: Given `"A12"` (3 characters), when the plate is normalized, then the answer is `null`.
- R13-f: Given `"A-12"` (4 characters, the minimum, with letter and digit), when normalized, then the answer is `"A-12"`.
- R13-g: Given `"ABC-123456"` (10 characters, the maximum), when normalized, then it is accepted.
- R13-h: Given `"ABC-1234567"` (11 characters), when normalized, then the answer is `null`.
- R13-i: Given `"ABCD"` (no digit), when normalized, then the answer is `null`.
- R13-j: Given `"1234"` (no letter), when normalized, then the answer is `null`.
- R13-k: Given seeded plate `"AKN-421"` already registered, when a new driver registers `"akn-421"`, then it is refused and no profile or vehicle is added.
- R14-a: Given seats `1`, when registration runs, then it is refused and nothing is saved.
- R14-b: Given seats `2` (the minimum), when registration runs, then it is accepted.
- R14-c: Given seats `6` (the maximum), when registration runs, then it is accepted.
- R14-d: Given seats `7`, when registration runs, then it is refused and nothing is saved.
- R14-e: Given seats `3.5`, when registration runs, then it is refused and nothing is saved.
- R15-a: Given an unknown user id, when registration runs, then it is refused and nothing is saved.
- R15-b: Given a passenger account, when registration runs, then it is refused and no profile or vehicle is saved.
- R15-c: Given seeded driver Ahmed who already has a profile, when registration runs again, then it is refused and his profile and vehicle are unchanged.
- R15-d: Given a new driver account and valid details, when registration succeeds, then the profile has status `pending`, the masked CNIC and the normalized license, the vehicle has `verified: false`, the driver id and the seats, and one profile and one vehicle were added.
- R16-a: Given a pending driver, when verification runs with `now`, then the profile status is `verified` with `verifiedAt` set to `now` and the vehicle is `verified: true`.
- R16-b: Given seeded verified driver Ahmed, when verification runs again, then it is refused and his status, `verifiedAt` and vehicle do not change.
- R16-c: Given an unknown user id, when verification runs, then it is refused and nothing changes.
- R16-d: Given a driver account with no profile, when verification runs, then it is refused and nothing changes.
- R17-a: Given seeded verified driver Ahmed, when publishing eligibility is checked, then the answer is `true`.
- R17-b: Given a pending driver with a pending vehicle, when eligibility is checked, then the answer is `false`.
- R17-c: Given a driver account with no profile, when eligibility is checked, then the answer is `false`.
- R17-d: Given a passenger account, when eligibility is checked, then the answer is `false`.
- R17-e: Given an unknown user id, when eligibility is checked, then the answer is `false`.
- R18 is checked by hand in the browser (form, mock upload labels, Checking step, pending return, verified skip, badges show Verified and never a full CNIC).

## 5. Edge cases
- CNIC typed with spaces and dashes mixes: cleaned to digits before the 13-digit check.
- Plate typed lowercase or with spaces around: normalized before duplicate check, so `" akn-421 "` collides with `"AKN-421"`.
- Same phone has a driver account and a passenger account: only the driver account registers a driver profile.
- Registration submitted twice (double click): the second call is refused because the profile already exists.
- Page reloaded while status is still pending: the register page offers "Complete demo verification" instead of the form, and the dashboard shows a pending badge.
- Already-verified driver opens the register page: sent to the dashboard.

## 6. Not included
- Real CNIC or license upload, file storage, OCR, NADRA or excise checks.
- Editing or deleting a driver profile or vehicle after registration.
- Multiple vehicles per driver (one vehicle per driver account in the demo).
- Re-verification, expiry or rejection flows.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How deep should verification be? | Mock full flow: upload CNIC/license, then verified badge. |
| Is the full CNIC ever stored? | Never. Only the masked form is stored and shown. |
| Vehicle seat limits? | Vehicle seats 2 to 6; cars carry 6 in the demo. |
| When is a driver verified? | After the demo verification step; until then the profile is pending. |
| Who can publish rides? | Only a verified driver with a verified vehicle (used in feature 03). |

## 8. Change log
- v1 (2026-12-25): first version
