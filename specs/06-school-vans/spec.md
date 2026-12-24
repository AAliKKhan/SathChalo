# Spec: SathChalo Kids (School Vans)

- Feature: 06 SathChalo Kids
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Problem
Parents in Karachi struggle to find reliable, verified transport for their children to and from school. While "School Vans" exist, they lack transparency and a "Trust Layer."

## 2. Solution
Extend SathChalo to include **School Rides**. Verified drivers can register as "School Partners" and publish specific school routes (Area -> School). Parents can book seats for their children, providing mandatory safety details (Child Name, Grade).

## 3. Rules (R)

### R46: School Authorization
Drivers must be verified and their vehicles must be marked as `schoolAuthorized` to publish school rides. A "Verified School Partner" badge is shown.

### R47: School Ride Definitions
- **Category:** A ride is either `carpool` or `school`.
- **Destination:** For school rides, the `toAreaId` is replaced by a `schoolId`.
- **Shifts:** School rides must specify a `shift`: `morning` (Home -> School), `afternoon` (School -> Home), or `both`.
- **Pricing:** Drivers set a `farePerSeat` (daily). A `monthlyFare` is automatically calculated as `farePerSeat * 22`.

### R48: Parent Search (School Mode)
- Parents can toggle "School Mode" in search.
- When active, the "Destination" dropdown shows a list of pre-defined Karachi Schools.
- Search matches rides where the `schoolId` matches the parent's selection and the `fromAreaId` matches the parent's home area (within radius).

### R49: Mandatory Child Details
- When booking a `school` category ride, the parent **must** provide:
  - `childName` (2 to 40 characters).
  - `childGrade` (e.g., "Grade 4", "Montessori", "O-Levels").
- These fields are mandatory; the booking is refused if missing.

### R50: Booking & Fees
- Platform fees (10%) apply to the total subtotal.
- For school rides, the booking summary shows both the daily rate and the estimated monthly rate (22 days).

## 4. Acceptance Criteria (AC)

### R46-a: Verified Partner Badge
- Given a driver `d-1` is verified and authorized
- When looking at their profile or ride
- Then a "Verified School Partner" badge is displayed.

### R47-a: Shift Validation
- Given a driver publishing a school ride
- When they don't select a shift
- Then the ride is refused with "Choose a shift (Morning, Afternoon, or Both)."

### R48-a: School Radius Match
- Given a school "KGS" at coords (10, 10) and a ride starting at "Gulshan" (22, 10) with 5km radius
- When a parent searches for "KGS" from an area 6km away from Gulshan
- Then the ride is not shown.

### R49-a: Child Name Required
- Given a parent booking a school ride
- When they leave the `childName` empty
- Then the booking is refused with "Enter the child's name."

### R50-a: Monthly Fare Calculation
- Given a school ride with `farePerSeat = 200`
- When viewing the quote for 1 seat
- Then the monthly estimate is shown as `PKR 4,400` (200 * 22).
