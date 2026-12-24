# Plan: SathChalo Kids

- Feature: 06 SathChalo Kids
- Status: Draft

## 1. Data Shape

### `lib/schools.ts`
- `School { id, name, x, y }`
- `SCHOOLS: School[]` (15 Karachi schools like Mama Parsi, St. Patrick's, KGS, etc.)
- `getSchool(id): School | undefined`

### `lib/sathchalo.ts`
- `RideCategory = 'carpool' | 'school'`
- `Shift = 'morning' | 'afternoon' | 'both'`
- `DriverProfile` += `schoolAuthorized: boolean`
- `Ride` += `category: RideCategory`, `schoolId?: string`, `shift?: Shift`
- `Booking` += `childName?: string`, `childGrade?: string`

## 2. Logic Updates

### `publishRide`
- If `category === 'school'`, validate `schoolId` and `shift`.
- Ensure `canPublishRides` (verified) AND `driver.schoolAuthorized`.

### `searchRides`
- Add `category` and `schoolId` filters.
- If `category === 'school'`, match `ride.schoolId === input.schoolId`.

### `bookRide`
- If `ride.category === 'school'`, validate `input.childName` and `input.childGrade`.

## 3. UI Changes

### `app/page.tsx`
- Add "SathChalo Kids" feature card.

### `app/search/page.tsx`
- Add a Toggle/Tabs for "Carpool" vs "School".
- If "School", replace Destination Area with School dropdown.

### `app/rides/[id]/page.tsx`
- Add Child Name/Grade inputs to booking form if `ride.category === 'school'`.
- Show "Verified School Partner" badge.

### `app/driver/dashboard/page.tsx`
- Display student details in the bookings list.

## 4. Test Plan
- `tests/06-school-vans.test.ts`
- Test school ride publishing refusals (not authorized, no school, no shift).
- Test parent search matching school coords.
- Test booking refusals (missing child details).
- Test monthly fare calculation.
