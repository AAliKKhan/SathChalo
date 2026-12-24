import { describe, expect, it } from "vitest";
import { getArea, type Area } from "@/lib/areas";
import {
  bookRide,
  bookingsForDriver,
  bookingsForPassenger,
  cancelBooking,
  createSeedState,
  distanceKm,
  driverEarnings,
  emptyState,
  login,
  publishRide,
  quoteFare,
  radiusCheck,
  searchRides,
  type AppState,
  type PaymentMethod,
  type Ride,
} from "@/lib/sathchalo";

const TODAY = "2026-12-25";
const NOW = "2026-12-25T09:00:00.000Z";

const seed = (): AppState => createSeedState(TODAY);

function area(id: string): Area {
  const found = getArea(id);
  if (!found) throw new Error(`Missing area ${id}`);
  return found;
}

function rideFixture(overrides: Partial<Ride> = {}): Ride {
  return { ...seed().rides[0], ...overrides };
}

function searchInput(
  overrides: Partial<Parameters<typeof searchRides>[1]> = {},
): Parameters<typeof searchRides>[1] {
  return {
    date: TODAY,
    fromAreaId: "gulshan-e-iqbal",
    toAreaId: "korangi",
    seats: 1,
    today: TODAY,
    ...overrides,
  };
}

function searchIds(state: AppState, overrides: Partial<Parameters<typeof searchRides>[1]> = {}) {
  return searchRides(state, searchInput(overrides)).map((r) => r.id);
}

function bookInput(
  overrides: Partial<Parameters<typeof bookRide>[1]> = {},
): Parameters<typeof bookRide>[1] {
  return {
    rideId: "r-1",
    passengerId: "u-3",
    pickupAreaId: "nipa",
    dropAreaId: "korangi",
    seats: 1,
    travelDate: TODAY,
    paymentMethod: "cash",
    today: TODAY,
    now: NOW,
    ...overrides,
  };
}

function expectRefused(res: ReturnType<typeof bookRide>, before: AppState) {
  expect(res.ok).toBe(false);
  if (res.ok) throw new Error("Expected refusal");
  expect(res.error.length).toBeGreaterThan(0);
  expect(before.rides.length).toBe(2);
  expect(before.bookings.length).toBe(1);
}

function stateForCliftonRide(): AppState {
  const state = seed();
  const r1 = state.rides.find((r) => r.id === "r-1")!;
  r1.fromAreaId = "clifton";
  r1.toAreaId = "saddar";
  r1.pickupRadiusKm = 5;
  r1.dropRadiusKm = 5;
  return state;
}

function publishExtra(overrides: Partial<Parameters<typeof publishRide>[1]> = {}) {
  return publishRide(seed(), {
    driverId: "u-1",
    fromAreaId: "gulshan-e-iqbal",
    toAreaId: "korangi",
    scheduleType: "daily",
    time: "09:00",
    seatsTotal: 2,
    farePerSeat: 150,
    pickupRadiusKm: 5,
    dropRadiusKm: 5,
    today: TODAY,
    now: NOW,
    ...overrides,
  });
}

describe("Feature 04: search and book", () => {
  describe("R30 distanceKm", () => {
    it("R30-a: same area has zero distance", () => {
      expect(distanceKm(area("saddar"), area("saddar"))).toBe(0);
    });
    it("R30-b: saddar to clifton is 5 km", () => {
      expect(distanceKm(area("saddar"), area("clifton"))).toBe(5);
    });
    it("R30-c: nipa to gulshan is about 3.606 km", () => {
      expect(distanceKm(area("nipa"), area("gulshan-e-iqbal"))).toBeCloseTo(Math.sqrt(13), 3);
    });
    it("R30-d: distance is symmetric", () => {
      expect(distanceKm(area("nipa"), area("gulshan-e-iqbal"))).toBe(
        distanceKm(area("gulshan-e-iqbal"), area("nipa")),
      );
    });
    it("R30-e: nazimabad to gulberg is about 2.236 km", () => {
      expect(distanceKm(area("nazimabad"), area("gulberg"))).toBeCloseTo(Math.sqrt(5), 3);
    });
  });

  describe("R31 quoteFare", () => {
    it("R31-a: 180 for 1 seat adds 18 fee", () => {
      expect(quoteFare(180, 1)).toEqual({
        fareSubtotal: 180,
        platformFee: 18,
        fareTotal: 198,
        driverEarning: 180,
      });
    });
    it("R31-b: 180 for 2 seats is 360 plus 36 fee", () => {
      expect(quoteFare(180, 2)).toEqual({
        fareSubtotal: 360,
        platformFee: 36,
        fareTotal: 396,
        driverEarning: 360,
      });
    });
    it("R31-c: 55 subtotal rounds 5.5 fee up to 6", () => {
      expect(quoteFare(55, 1)).toEqual({
        fareSubtotal: 55,
        platformFee: 6,
        fareTotal: 61,
        driverEarning: 55,
      });
    });
    it("R31-d: 54 subtotal rounds 5.4 fee down to 5", () => {
      expect(quoteFare(54, 1)).toEqual({
        fareSubtotal: 54,
        platformFee: 5,
        fareTotal: 59,
        driverEarning: 54,
      });
    });
    it("R31-e: 51 subtotal fee is 5", () => {
      expect(quoteFare(51, 1)).toEqual({
        fareSubtotal: 51,
        platformFee: 5,
        fareTotal: 56,
        driverEarning: 51,
      });
    });
    it("R31-f: 65 subtotal rounds 6.5 fee up to 7", () => {
      expect(quoteFare(65, 1)).toEqual({
        fareSubtotal: 65,
        platformFee: 7,
        fareTotal: 72,
        driverEarning: 65,
      });
    });
    it("R31-g: 5000 for 6 seats is 30000 plus 3000 fee", () => {
      expect(quoteFare(5000, 6)).toEqual({
        fareSubtotal: 30000,
        platformFee: 3000,
        fareTotal: 33000,
        driverEarning: 30000,
      });
    });
    it("R31-h: 50 subtotal fee is 5", () => {
      expect(quoteFare(50, 1)).toEqual({
        fareSubtotal: 50,
        platformFee: 5,
        fareTotal: 55,
        driverEarning: 50,
      });
    });
    it("R31-i: 45 subtotal rounds 4.5 fee up to 5", () => {
      expect(quoteFare(15, 3)).toEqual({
        fareSubtotal: 45,
        platformFee: 5,
        fareTotal: 50,
        driverEarning: 45,
      });
    });
  });

  describe("R32 radiusCheck", () => {
    it("R32-a: nipa pickup and korangi drop within r-1 radius", () => {
      const check = radiusCheck(seed().rides[0], "nipa", "korangi");
      expect(check.ok).toBe(true);
      expect(check.pickupOk).toBe(true);
      expect(check.dropOk).toBe(true);
      expect(check.pickupDistanceKm).toBeCloseTo(Math.sqrt(13), 3);
      expect(check.dropDistanceKm).toBe(0);
      expect(check.message).toBe("Pickup and drop are within the radius.");
    });
    it("R32-b: bahadurabad pickup outside r-1 radius", () => {
      const check = radiusCheck(seed().rides[0], "bahadurabad", "korangi");
      expect(check.ok).toBe(false);
      expect(check.pickupOk).toBe(false);
      expect(check.dropOk).toBe(true);
      expect(check.pickupDistanceKm).toBeCloseTo(Math.sqrt(50), 3);
      expect(check.message).toBe("Pickup is too far from the ride's from area.");
    });
    it("R32-c: saddar drop outside r-1 radius", () => {
      const check = radiusCheck(seed().rides[0], "nipa", "saddar");
      expect(check.ok).toBe(false);
      expect(check.pickupOk).toBe(true);
      expect(check.dropOk).toBe(false);
      expect(check.dropDistanceKm).toBe(12);
      expect(check.message).toBe("Drop is too far from the ride's to area.");
    });
    it("R32-d: both pickup and drop outside r-1 radius", () => {
      const check = radiusCheck(seed().rides[0], "bahadurabad", "saddar");
      expect(check.ok).toBe(false);
      expect(check.pickupOk).toBe(false);
      expect(check.dropOk).toBe(false);
      expect(check.message).toBe("Pickup and drop are too far from the ride's route.");
    });
    it("R32-e: pickup exactly 5 km is allowed", () => {
      const ride = rideFixture({ fromAreaId: "clifton", toAreaId: "saddar", pickupRadiusKm: 5 });
      const check = radiusCheck(ride, "saddar", "saddar");
      expect(check.pickupDistanceKm).toBe(5);
      expect(check.pickupOk).toBe(true);
    });
    it("R32-f: pickup just below 5 km is allowed", () => {
      const ride = rideFixture({ fromAreaId: "clifton", toAreaId: "saddar", pickupRadiusKm: 5 });
      const check = radiusCheck(ride, "dha", "saddar");
      expect(check.pickupDistanceKm).toBeCloseTo(Math.sqrt(13), 3);
      expect(check.pickupOk).toBe(true);
    });
    it("R32-g: pickup just above 5 km is refused", () => {
      const ride = rideFixture({ fromAreaId: "clifton", toAreaId: "saddar", pickupRadiusKm: 5 });
      const check = radiusCheck(ride, "sea-view", "saddar");
      expect(check.pickupDistanceKm).toBeCloseTo(Math.sqrt(29), 3);
      expect(check.pickupOk).toBe(false);
      expect(check.ok).toBe(false);
    });
    it("R32-h: drop exactly 5 km is allowed", () => {
      const check = radiusCheck(seed().rides[1], "nazimabad", "saddar");
      expect(check.dropDistanceKm).toBe(5);
      expect(check.dropOk).toBe(true);
      expect(check.pickupOk).toBe(true);
      expect(check.ok).toBe(true);
    });
    it("R32-i: drop just above 5 km is refused", () => {
      const check = radiusCheck(seed().rides[1], "nazimabad", "sea-view");
      expect(check.dropDistanceKm).toBeCloseTo(Math.sqrt(29), 3);
      expect(check.dropOk).toBe(false);
      expect(check.ok).toBe(false);
    });
    it("R32-j: unknown pickup area is refused", () => {
      const check = radiusCheck(seed().rides[0], "nowhere", "korangi");
      expect(check.pickupOk).toBe(false);
      expect(check.ok).toBe(false);
      expect(check.pickupDistanceKm).toBe(Infinity);
      expect(check.message).toBe("Choose a valid pickup and drop area.");
    });
    it("R32-k: unknown drop area is refused", () => {
      const check = radiusCheck(seed().rides[0], "nipa", "nowhere");
      expect(check.dropOk).toBe(false);
      expect(check.ok).toBe(false);
      expect(check.dropDistanceKm).toBe(Infinity);
      expect(check.message).toBe("Choose a valid pickup and drop area.");
    });
    it("R32-l: wider ride radii allow farther pickup and drop", () => {
      const ride = rideFixture({
        fromAreaId: "clifton",
        toAreaId: "saddar",
        pickupRadiusKm: 10,
        dropRadiusKm: 10,
      });
      const check = radiusCheck(ride, "bahadurabad", "sea-view");
      expect(check.pickupDistanceKm).toBeCloseTo(Math.sqrt(40), 3);
      expect(check.dropDistanceKm).toBeGreaterThanOrEqual(9.999999);
      expect(check.pickupOk).toBe(true);
      expect(check.dropOk).toBe(true);
      expect(check.ok).toBe(true);
    });
    it("R32-m: radiusCheck does not mutate the ride", () => {
      const ride = seed().rides[0];
      const snapshot = JSON.stringify(ride);
      radiusCheck(ride, "nipa", "korangi");
      radiusCheck(ride, "nowhere", "nowhere");
      expect(JSON.stringify(ride)).toBe(snapshot);
    });
  });

  describe("R33 searchRides", () => {
    it("R33-a: seeded search finds r-1 for today", () => {
      expect(searchIds(seed())).toEqual(["r-1"]);
    });
    it("R33-b: daily ride matches tomorrow", () => {
      expect(searchIds(seed(), { date: "2026-12-26" })).toEqual(["r-1"]);
    });
    it("R33-c: wrong to area returns nothing", () => {
      expect(searchIds(seed(), { toAreaId: "clifton" })).toEqual([]);
    });
    it("R33-d: seats equal to available are found", () => {
      expect(searchIds(seed(), { seats: 5 })).toEqual(["r-1"]);
    });
    it("R33-e: one more seat than available returns nothing", () => {
      expect(searchIds(seed(), { seats: 6 })).toEqual([]);
    });
    it("R33-f: zero seats returns nothing", () => {
      expect(searchIds(seed(), { seats: 0 })).toEqual([]);
    });
    it("R33-g: fractional seats returns nothing", () => {
      expect(searchIds(seed(), { seats: 1.5 })).toEqual([]);
    });
    it("R33-h: invalid date returns nothing", () => {
      expect(searchIds(seed(), { date: "2026-02-30" })).toEqual([]);
    });
    it("R33-i: yesterday returns nothing", () => {
      expect(searchIds(seed(), { date: "2026-12-24" })).toEqual([]);
    });
    it("R33-j: date before today parameter returns nothing", () => {
      expect(searchIds(seed(), { date: "2026-12-25", today: "2026-12-26" })).toEqual([]);
    });
    it("R33-k: unknown from area returns nothing", () => {
      expect(searchIds(seed(), { fromAreaId: "nowhere" })).toEqual([]);
    });
    it("R33-l: unknown to area returns nothing", () => {
      expect(searchIds(seed(), { toAreaId: "nowhere" })).toEqual([]);
    });
    it("R33-m: same from and to returns nothing", () => {
      expect(searchIds(seed(), { toAreaId: "gulshan-e-iqbal" })).toEqual([]);
    });
    it("R33-n: womenOnly filter returns only women-only rides", () => {
      const state = seed();
      expect(
        searchIds(state, {
          fromAreaId: "north-nazimabad",
          toAreaId: "clifton",
          womenOnly: true,
        }),
      ).toEqual(["r-2"]);
      expect(searchIds(state, { womenOnly: true })).toEqual([]);
    });
    it("R33-o: acOnly filter excludes non-AC rides", () => {
      const extra = publishExtra({ ac: false });
      expect(extra.ok).toBe(true);
      if (!extra.ok) return;
      expect(searchIds(extra.state, { acOnly: true })).toEqual(["r-1"]);
      expect(searchIds(extra.state)).toEqual(["r-1", "r-3"]);
    });
    it("R33-p: acOnly with womenOnly finds r-2", () => {
      expect(
        searchIds(seed(), {
          fromAreaId: "north-nazimabad",
          toAreaId: "clifton",
          acOnly: true,
          womenOnly: true,
        }),
      ).toEqual(["r-2"]);
    });
    it("R33-q: weekdays ride matches only chosen weekday", () => {
      const extra = publishExtra({
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "landhi",
        scheduleType: "weekdays",
        days: ["Mon"],
      });
      expect(extra.ok).toBe(true);
      if (!extra.ok) return;
      const base = { fromAreaId: "gulshan-e-iqbal", toAreaId: "landhi" };
      expect(searchIds(extra.state, { ...base, date: "2026-12-28" })).toEqual(["r-3"]);
      expect(searchIds(extra.state, { ...base, date: "2026-12-29" })).toEqual([]);
    });
    it("R33-r: oneoff ride matches only its date", () => {
      const extra = publishExtra({
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "airport",
        scheduleType: "oneoff",
        date: "2026-12-31",
      });
      expect(extra.ok).toBe(true);
      if (!extra.ok) return;
      const base = { fromAreaId: "gulshan-e-iqbal", toAreaId: "airport" };
      expect(searchIds(extra.state, { ...base, date: "2026-12-31" })).toEqual(["r-3"]);
      expect(searchIds(extra.state, { ...base, date: "2027-01-01" })).toEqual([]);
    });
    it("R33-s: full ride is excluded", () => {
      const state = seed();
      state.rides[0].seatsAvailable = 0;
      state.rides[0].status = "full";
      expect(searchIds(state)).toEqual([]);
    });
    it("R33-t: ride with 3 seats matches 3 and not 4", () => {
      const extra = publishExtra({ seatsTotal: 3 });
      expect(extra.ok).toBe(true);
      if (!extra.ok) return;
      expect(searchIds(extra.state, { seats: 3 })).toContain("r-3");
      const four = searchIds(extra.state, { seats: 4 });
      expect(four).not.toContain("r-3");
      expect(four).toEqual(["r-1"]);
    });
    it("R33-u: ride of unverified vehicle is hidden", () => {
      const state = seed();
      state.vehicles[0].verified = false;
      expect(searchIds(state)).toEqual([]);
    });
    it("R33-v: results ordered by time then id", () => {
      let state = seed();
      const at = NOW;
      const first = publishRide(state, {
        driverId: "u-1",
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "korangi",
        scheduleType: "daily",
        time: "07:00",
        seatsTotal: 2,
        farePerSeat: 150,
        pickupRadiusKm: 5,
        dropRadiusKm: 5,
        today: TODAY,
        now: at,
      });
      if (!first.ok) throw new Error(first.error);
      state = first.state;
      const second = publishRide(state, {
        driverId: "u-1",
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "korangi",
        scheduleType: "daily",
        time: "07:00",
        seatsTotal: 2,
        farePerSeat: 150,
        pickupRadiusKm: 5,
        dropRadiusKm: 5,
        today: TODAY,
        now: at,
      });
      if (!second.ok) throw new Error(second.error);
      state = second.state;
      const third = publishRide(state, {
        driverId: "u-1",
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "korangi",
        scheduleType: "daily",
        time: "06:30",
        seatsTotal: 2,
        farePerSeat: 150,
        pickupRadiusKm: 5,
        dropRadiusKm: 5,
        today: TODAY,
        now: at,
      });
      if (!third.ok) throw new Error(third.error);
      expect(searchIds(third.state)).toEqual(["r-5", "r-3", "r-4", "r-1"]);
    });
    it("R33-w: search does not mutate state", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      searchRides(state, searchInput());
      searchRides(state, searchInput({ fromAreaId: "nowhere" }));
      expect(JSON.stringify(state)).toBe(snapshot);
    });
    it("R33-x: empty state returns nothing", () => {
      expect(searchIds(emptyState())).toEqual([]);
    });
  });

  describe("R34 bookRide", () => {
    it("R34-a: valid cash booking confirms with receipt fields", () => {
      const state = seed();
      const res = bookRide(state, bookInput());
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data).toEqual({
        id: "b-2",
        rideId: "r-1",
        driverId: "u-1",
        passengerId: "u-3",
        travelDate: TODAY,
        pickupAreaId: "nipa",
        dropAreaId: "korangi",
        seats: 1,
        fareSubtotal: 180,
        platformFee: 18,
        fareTotal: 198,
        driverEarning: 180,
        paymentMethod: "cash",
        paymentStatus: "pay_on_ride",
        status: "confirmed",
        refundAmount: 0,
        refundStatus: "none",
        createdAt: NOW,
      });
      const ride = res.state.rides.find((r) => r.id === "r-1")!;
      expect(ride.seatsAvailable).toBe(4);
      expect(ride.status).toBe("active");
      expect(res.state.bookings.length).toBe(2);
      expect(state.bookings.length).toBe(1);
    });
    it("R34-b: online booking is marked paid with fee totals", () => {
      const res = bookRide(seed(), bookInput({ paymentMethod: "online", seats: 2 }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.paymentMethod).toBe("online");
      expect(res.data.paymentStatus).toBe("paid");
      expect(res.data.fareSubtotal).toBe(360);
      expect(res.data.platformFee).toBe(36);
      expect(res.data.fareTotal).toBe(396);
      expect(res.data.driverEarning).toBe(360);
      expect(res.state.rides.find((r) => r.id === "r-1")!.seatsAvailable).toBe(3);
    });
    it("R34-c: createdAt defaults to ISO timestamp", () => {
      const input = bookInput();
      delete input.now;
      const res = bookRide(seed(), input);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
    it("R34-d: booking all remaining seats fills the ride", () => {
      const res = bookRide(seed(), bookInput({ seats: 5 }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      const ride = res.state.rides.find((r) => r.id === "r-1")!;
      expect(ride.seatsAvailable).toBe(0);
      expect(ride.status).toBe("full");
    });
    it("R34-e: one seat above available is refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ seats: 6 })), state);
      expect(state.rides[0].seatsAvailable).toBe(5);
    });
    it("R34-f: zero seats refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ seats: 0 })), state);
    });
    it("R34-g: fractional seats refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ seats: 1.5 })), state);
    });
    it("R34-h: negative seats refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ seats: -1 })), state);
    });
    it("R34-i: unknown payment method refused", () => {
      const state = seed();
      expectRefused(
        bookRide(state, bookInput({ paymentMethod: "card" as unknown as PaymentMethod })),
        state,
      );
    });
    it("R34-j: unknown passenger refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ passengerId: "u-999" })), state);
    });
    it("R34-k: driver account cannot book", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ passengerId: "u-1" })), state);
    });
    it("R34-l: unknown ride refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ rideId: "r-999" })), state);
    });
    it("R34-m: full ride refused", () => {
      const state = seed();
      state.rides[0].seatsAvailable = 0;
      state.rides[0].status = "full";
      expectRefused(bookRide(state, bookInput()), state);
    });
    it("R34-n: invalid travel date refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ travelDate: "2026-02-30" })), state);
    });
    it("R34-o: yesterday travel date refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ travelDate: "2026-12-24" })), state);
    });
    it("R34-p: travel date not matching schedule refused", () => {
      const extra = publishExtra({
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "airport",
        scheduleType: "oneoff",
        date: "2026-12-31",
      });
      expect(extra.ok).toBe(true);
      if (!extra.ok) return;
      const res = bookRide(
        extra.state,
        bookInput({ rideId: "r-3", dropAreaId: "airport", travelDate: TODAY }),
      );
      expect(res.ok).toBe(false);
      expect(extra.state.rides.find((r) => r.id === "r-3")!.seatsAvailable).toBe(2);
      expect(extra.state.bookings.length).toBe(1);
    });
    it("R34-q: unknown pickup area refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ pickupAreaId: "nowhere" })), state);
    });
    it("R34-r: pickup outside radius refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ pickupAreaId: "bahadurabad" })), state);
    });
    it("R34-s: drop outside radius refused", () => {
      const state = seed();
      expectRefused(bookRide(state, bookInput({ dropAreaId: "saddar" })), state);
    });
    it("R34-t: pickup exactly at radius is allowed", () => {
      const state = stateForCliftonRide();
      const res = bookRide(state, bookInput({ pickupAreaId: "saddar", dropAreaId: "saddar" }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.status).toBe("confirmed");
      expect(res.state.rides[0].seatsAvailable).toBe(4);
    });
    it("R34-u: pickup just above radius refused", () => {
      const state = stateForCliftonRide();
      expectRefused(bookRide(state, bookInput({ pickupAreaId: "sea-view", dropAreaId: "saddar" })), state);
    });
    it("R34-v: refusal changes nothing", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      const res = bookRide(state, bookInput({ seats: 6 }));
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error).toMatch(/seat/i);
      expect(JSON.stringify(state)).toBe(snapshot);
      expect(state.rides.length).toBe(2);
      expect(state.bookings.length).toBe(1);
      expect(state.users.length).toBe(3);
      expect(state.rides[0].seatsAvailable).toBe(5);
    });
  });

  describe("R35 cancelBooking", () => {
    it("R35-a: cash booking cancel restores seats and no refund", () => {
      const state = seed();
      const res = cancelBooking(state, "b-1", "u-3", NOW);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.status).toBe("cancelled");
      expect(res.data.refundAmount).toBe(0);
      expect(res.data.refundStatus).toBe("none");
      expect(res.data.createdAt).toBe("2026-12-25T06:30:00.000Z");
      const ride = res.state.rides.find((r) => r.id === "r-1")!;
      expect(ride.seatsAvailable).toBe(6);
      expect(ride.status).toBe("active");
      expect(state.rides[0].seatsAvailable).toBe(5);
      expect(state.bookings[0].status).toBe("confirmed");
    });
    it("R35-b: online booking cancel refunds full total", () => {
      const booked = bookRide(seed(), bookInput({ paymentMethod: "online", seats: 2 }));
      expect(booked.ok).toBe(true);
      if (!booked.ok) return;
      expect(booked.data.fareTotal).toBe(396);
      expect(booked.state.rides[0].seatsAvailable).toBe(3);
      const res = cancelBooking(booked.state, booked.data.id, "u-3", NOW);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.status).toBe("cancelled");
      expect(res.data.refundAmount).toBe(396);
      expect(res.data.refundStatus).toBe("refunded");
      expect(res.state.rides[0].seatsAvailable).toBe(5);
    });
    it("R35-c: cancelling frees a full ride", () => {
      const booked = bookRide(seed(), bookInput({ seats: 5 }));
      expect(booked.ok).toBe(true);
      if (!booked.ok) return;
      expect(booked.state.rides[0].status).toBe("full");
      const res = cancelBooking(booked.state, booked.data.id, "u-3", NOW);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      const ride = res.state.rides.find((r) => r.id === "r-1")!;
      expect(ride.status).toBe("active");
      expect(ride.seatsAvailable).toBe(5);
    });
    it("R35-d: unknown booking refused", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      const res = cancelBooking(state, "b-999", "u-3", NOW);
      expect(res.ok).toBe(false);
      expect(JSON.stringify(state)).toBe(snapshot);
    });
    it("R35-e: driver cannot cancel a booking", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      const res = cancelBooking(state, "b-1", "u-1", NOW);
      expect(res.ok).toBe(false);
      expect(JSON.stringify(state)).toBe(snapshot);
    });
    it("R35-f: another passenger cannot cancel", () => {
      const loginRes = login(seed(), {
        role: "passenger",
        phone: "03005556666",
        name: "Hina Ali",
        otp: "1234",
      });
      expect(loginRes.ok).toBe(true);
      if (!loginRes.ok) return;
      const state = loginRes.state;
      const snapshot = JSON.stringify(state);
      const res = cancelBooking(state, "b-1", loginRes.data.id, NOW);
      expect(res.ok).toBe(false);
      expect(JSON.stringify(state)).toBe(snapshot);
    });
    it("R35-g: unknown user cannot cancel", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      const res = cancelBooking(state, "b-1", "u-999", NOW);
      expect(res.ok).toBe(false);
      expect(JSON.stringify(state)).toBe(snapshot);
    });
    it("R35-h: already cancelled booking refused", () => {
      const first = cancelBooking(seed(), "b-1", "u-3", NOW);
      expect(first.ok).toBe(true);
      if (!first.ok) return;
      const snapshot = JSON.stringify(first.state);
      const second = cancelBooking(first.state, "b-1", "u-3", NOW);
      expect(second.ok).toBe(false);
      expect(JSON.stringify(first.state)).toBe(snapshot);
    });
    it("R35-i: cancel keeps the booking in history", () => {
      const res = cancelBooking(seed(), "b-1", "u-3", NOW);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.state.bookings.length).toBe(1);
      expect(res.state.bookings.find((b) => b.id === "b-1")?.status).toBe("cancelled");
    });
  });

  describe("R36 bookingsForPassenger", () => {
    it("R36-a: seeded passenger sees b-1", () => {
      expect(bookingsForPassenger(seed(), "u-3").map((b) => b.id)).toEqual(["b-1"]);
    });
    it("R36-b: passenger with no bookings gets empty list", () => {
      expect(bookingsForPassenger(seed(), "u-2")).toEqual([]);
      expect(bookingsForPassenger(seed(), "u-999")).toEqual([]);
    });
    it("R36-c: passenger bookings newest first", () => {
      const booked = bookRide(
        seed(),
        bookInput({
          rideId: "r-2",
          pickupAreaId: "nazimabad",
          dropAreaId: "saddar",
          now: "2026-12-26T10:00:00.000Z",
        }),
      );
      expect(booked.ok).toBe(true);
      if (!booked.ok) return;
      expect(bookingsForPassenger(booked.state, "u-3").map((b) => b.id)).toEqual(["b-2", "b-1"]);
    });
    it("R36-d: same time bookings ordered by id descending", () => {
      let state = seed();
      for (let i = 0; i < 2; i++) {
        const res = bookRide(
          state,
          bookInput({
            rideId: "r-2",
            pickupAreaId: "nazimabad",
            dropAreaId: "saddar",
            now: "2026-12-26T10:00:00.000Z",
          }),
        );
        if (!res.ok) throw new Error(res.error);
        state = res.state;
      }
      expect(bookingsForPassenger(state, "u-3").map((b) => b.id)).toEqual(["b-3", "b-2", "b-1"]);
    });
    it("R36-e: bookingsForPassenger does not mutate", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      bookingsForPassenger(state, "u-3");
      bookingsForPassenger(state, "u-999");
      expect(JSON.stringify(state)).toBe(snapshot);
    });
  });

  describe("R37 bookingsForDriver", () => {
    it("R37-a: seeded driver sees b-1", () => {
      expect(bookingsForDriver(seed(), "u-1").map((b) => b.id)).toEqual(["b-1"]);
    });
    it("R37-b: seeded second driver sees none", () => {
      expect(bookingsForDriver(seed(), "u-2")).toEqual([]);
    });
    it("R37-c: unknown driver gets empty list", () => {
      expect(bookingsForDriver(seed(), "u-999")).toEqual([]);
    });
    it("R37-d: driver sees only bookings for own rides", () => {
      const booked = bookRide(
        seed(),
        bookInput({
          rideId: "r-2",
          pickupAreaId: "nazimabad",
          dropAreaId: "saddar",
        }),
      );
      expect(booked.ok).toBe(true);
      if (!booked.ok) return;
      expect(bookingsForDriver(booked.state, "u-2").map((b) => b.id)).toEqual(["b-2"]);
      expect(bookingsForDriver(booked.state, "u-1").map((b) => b.id)).toEqual(["b-1"]);
    });
    it("R37-e: driver bookings same time ordered by id descending", () => {
      let state = seed();
      for (let i = 0; i < 2; i++) {
        const res = bookRide(state, bookInput({ now: "2026-12-26T10:00:00.000Z" }));
        if (!res.ok) throw new Error(res.error);
        state = res.state;
      }
      expect(bookingsForDriver(state, "u-1").map((b) => b.id)).toEqual(["b-3", "b-2", "b-1"]);
    });
    it("R37-f: bookingsForDriver does not mutate", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      bookingsForDriver(state, "u-1");
      bookingsForDriver(state, "u-999");
      expect(JSON.stringify(state)).toBe(snapshot);
    });
  });

  describe("R38 driverEarnings", () => {
    it("R38-a: seeded Ahmed earnings 180", () => {
      expect(driverEarnings(seed(), "u-1")).toBe(180);
    });
    it("R38-b: seeded Fatima earnings 0", () => {
      expect(driverEarnings(seed(), "u-2")).toBe(0);
    });
    it("R38-c: unknown driver earnings 0", () => {
      expect(driverEarnings(seed(), "u-999")).toBe(0);
    });
    it("R38-d: confirmed bookings are summed", () => {
      const booked = bookRide(seed(), bookInput({ seats: 2 }));
      expect(booked.ok).toBe(true);
      if (!booked.ok) return;
      expect(driverEarnings(booked.state, "u-1")).toBe(540);
    });
    it("R38-e: cancelled booking excluded", () => {
      const cancelled = cancelBooking(seed(), "b-1", "u-3", NOW);
      expect(cancelled.ok).toBe(true);
      if (!cancelled.ok) return;
      expect(driverEarnings(cancelled.state, "u-1")).toBe(0);
    });
    it("R38-f: other driver's bookings excluded", () => {
      const booked = bookRide(
        seed(),
        bookInput({ rideId: "r-2", pickupAreaId: "nazimabad", dropAreaId: "saddar" }),
      );
      expect(booked.ok).toBe(true);
      if (!booked.ok) return;
      expect(driverEarnings(booked.state, "u-2")).toBe(200);
      expect(driverEarnings(booked.state, "u-1")).toBe(180);
    });
    it("R38-g: driverEarnings does not mutate", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      driverEarnings(state, "u-1");
      driverEarnings(state, "u-999");
      expect(JSON.stringify(state)).toBe(snapshot);
    });
  });
});
