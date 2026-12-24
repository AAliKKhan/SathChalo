# SathChalo

> Ride together, earn together.

SathChalo is a route-based carpooling app for Karachi. Drivers share the empty seats on their daily commute, and passengers book a seat with home pickup and a destination drop-off near the driver's route. Verified drivers and insured rides are the trust layer over local transport and ride-hailing apps.

Built for the SMIT BootCamp 8-hour hackathon. Runs fully in the browser for the demo: no database, no server, no login provider, no real payments.

## Status

- Repo setup and SDD flow: see `specs/` and `AGENTS.md`.
- Features are built one branch at a time and merged into `main` through pull requests.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest rules tests
npm run build    # production build + type check
```

## Demo accounts (made up)

| Role | Name | Phone | Notes |
|---|---|---|---|
| Driver | Ahmed Raza | 0300-1234567 | Verified, Toyota Corolla, 6 seats, Gulshan-e-Iqbal → Korangi |
| Driver | Fatima Noor | 0301-9876543 | Verified, Suzuki Cultus, 6 seats, North Nazimabad → Clifton (women-only, AC) |
| Passenger | Sara Khan | 0300-7654321 | Has one cash booking on Ahmed's ride |

Mock OTP: `1234` (shown on screen). Demo buttons on the sign-in page sign in these accounts without typing the OTP.

## Specs

- `specs/README.md` explains the folder.
- `specs/01-accounts/`, `specs/02-driver-registration/`, `specs/03-rides/`, `specs/04-search-book/`.
