import { describe, expect, it } from "vitest";
import {
  createSeedState,
  isValidDateISO,
  login,
  matchesDate,
  publishRide,
  registerDriver,
  rideById,
  ridesForDriver,
  verifyDriver,
  weekdayOf,
  type AppState,
  type Ride,
  type ScheduleType,
} from "@/lib/sathchalo";

const TODAY = "2026-12-25";
const NOW = "2026-12-25T09:00:00.000Z";

const seed = (): AppState => createSeedState(TODAY);

function baseInput(
  overrides: Partial<Parameters<typeof publishRide>[1]> = {},
): Parameters<typeof publishRide>[1] {
  return {
    driverId: "u-1",
    fromAreaId: "bahadurabad",
    toAreaId: "saddar",
    scheduleType: "daily",
    time: "09:00",
    seatsTotal: 3,
    farePerSeat: 200,
    pickupRadiusKm: 5,
    dropRadiusKm: 5,
    today: TODAY,
    now: NOW,
    ...overrides,
  };
}

function expectRefused(res: ReturnType<typeof publishRide>, before: AppState) {
  expect(res.ok).toBe(false);
  if (res.ok) throw new Error("Expected refusal");
  expect(res.error.length).toBeGreaterThan(0);
  expect(before.rides.length).toBe(2);
}

function rideFixture(overrides: Partial<Ride> = {}): Ride {
  return { ...seed().rides[1], ...overrides };
}

function stateWithPendingDriver(): { state: AppState; userId: string } {
  const loginRes = login(seed(), {
    role: "driver",
    phone: "03001112222",
    name: "Imran Khan",
    otp: "1234",
  });
  if (!loginRes.ok) throw new Error(loginRes.error);
  const userId = loginRes.data.id;
  const reg = registerDriver(loginRes.state, {
    userId,
    cnic: "4210112345671",
    licenseNo: "KHI-DL-55555",
    vehicle: {
      make: "Suzuki",
      model: "Alto",
      color: "Red",
      plate: "ALT-222",
      seats: 2,
    },
    now: NOW,
  });
  if (!reg.ok) throw new Error(reg.error);
  return { state: reg.state, userId };
}

function stateWithTwoSeatDriver(): { state: AppState; userId: string } {
  const pending = stateWithPendingDriver();
  const verified = verifyDriver(pending.state, pending.userId, NOW);
  if (!verified.ok) throw new Error(verified.error);
  return { state: verified.state, userId: pending.userId };
}

describe("Feature 03: rides", () => {
  describe("R19 isValidDateISO", () => {
    it("R19-a: 2026-12-25 is a valid ISO date", () => {
      expect(isValidDateISO("2026-12-25")).toBe(true);
    });
    it("R19-b: 2028-02-29 leap day is valid", () => {
      expect(isValidDateISO("2028-02-29")).toBe(true);
    });
    it("R19-c: 2026-02-29 non-leap is invalid", () => {
      expect(isValidDateISO("2026-02-29")).toBe(false);
    });
    it("R19-d: 2026-04-31 is invalid", () => {
      expect(isValidDateISO("2026-04-31")).toBe(false);
    });
    it("R19-e: 2026-01-01 minimum is valid", () => {
      expect(isValidDateISO("2026-01-01")).toBe(true);
    });
    it("R19-f: 2026-12-31 maximum is valid", () => {
      expect(isValidDateISO("2026-12-31")).toBe(true);
    });
    it("R19-g: 2026-01-00 day zero is invalid", () => {
      expect(isValidDateISO("2026-01-00")).toBe(false);
    });
    it("R19-h: 2026-01-32 day 32 is invalid", () => {
      expect(isValidDateISO("2026-01-32")).toBe(false);
    });
    it("R19-i: 2026-00-10 month zero is invalid", () => {
      expect(isValidDateISO("2026-00-10")).toBe(false);
    });
    it("R19-j: 2026-13-01 month 13 is invalid", () => {
      expect(isValidDateISO("2026-13-01")).toBe(false);
    });
    it("R19-k: 2026-1-05 not padded is invalid", () => {
      expect(isValidDateISO("2026-1-05")).toBe(false);
    });
    it("R19-l: 25-12-2026 wrong order is invalid", () => {
      expect(isValidDateISO("25-12-2026")).toBe(false);
    });
    it("R19-m: date with time part is invalid", () => {
      expect(isValidDateISO("2026-12-25T00:00:00Z")).toBe(false);
    });
    it("R19-n: empty date is invalid", () => {
      expect(isValidDateISO("")).toBe(false);
    });
  });

  describe("R20 weekdayOf", () => {
    it("R20-a: 2026-12-25 is Fri", () => {
      expect(weekdayOf("2026-12-25")).toBe("Fri");
    });
    it("R20-b: 2026-12-21 is Mon", () => {
      expect(weekdayOf("2026-12-21")).toBe("Mon");
    });
    it("R20-c: 2026-12-27 is Sun", () => {
      expect(weekdayOf("2026-12-27")).toBe("Sun");
    });
    it("R20-d: 2027-01-01 is Fri", () => {
      expect(weekdayOf("2027-01-01")).toBe("Fri");
    });
    it("R20-e: 2028-02-29 is Tue", () => {
      expect(weekdayOf("2028-02-29")).toBe("Tue");
    });
    it("R20-f: 2026-02-30 has no weekday", () => {
      expect(weekdayOf("2026-02-30")).toBeNull();
    });
    it("R20-g: garbage has no weekday", () => {
      expect(weekdayOf("not-a-date")).toBeNull();
    });
  });

  describe("R21 matchesDate", () => {
    const daily = rideFixture({ scheduleType: "daily", days: [], date: undefined });
    const weekdays = rideFixture({
      scheduleType: "weekdays",
      days: ["Mon", "Wed"],
      date: undefined,
    });
    const oneoff = rideFixture({
      scheduleType: "oneoff",
      days: [],
      date: "2026-12-31",
    });

    it("R21-a: daily matches a valid date", () => {
      expect(matchesDate(daily, "2026-12-25")).toBe(true);
    });
    it("R21-b: daily does not match an invalid date", () => {
      expect(matchesDate(daily, "2026-02-30")).toBe(false);
    });
    it("R21-c: weekdays matches Monday", () => {
      expect(matchesDate(weekdays, "2026-12-21")).toBe(true);
    });
    it("R21-d: weekdays matches Wednesday", () => {
      expect(matchesDate(weekdays, "2026-12-23")).toBe(true);
    });
    it("R21-e: weekdays skips Tuesday", () => {
      expect(matchesDate(weekdays, "2026-12-22")).toBe(false);
    });
    it("R21-f: weekdays skips Sunday", () => {
      expect(matchesDate(weekdays, "2026-12-27")).toBe(false);
    });
    it("R21-g: weekdays with no days matches nothing", () => {
      expect(matchesDate(rideFixture({ scheduleType: "weekdays", days: [] }), "2026-12-21")).toBe(
        false,
      );
    });
    it("R21-h: oneoff matches its date", () => {
      expect(matchesDate(oneoff, "2026-12-31")).toBe(true);
    });
    it("R21-i: oneoff skips the day before", () => {
      expect(matchesDate(oneoff, "2026-12-30")).toBe(false);
    });
    it("R21-j: oneoff skips the day after", () => {
      expect(matchesDate(oneoff, "2027-01-01")).toBe(false);
    });
    it("R21-k: oneoff without date matches nothing", () => {
      expect(matchesDate(rideFixture({ scheduleType: "oneoff", days: [], date: undefined }), "2026-12-31")).toBe(false);
    });
    it("R21-l: unknown schedule matches nothing", () => {
      const weird = rideFixture({
        scheduleType: "monthly" as unknown as ScheduleType,
        days: ["Mon"],
      });
      expect(matchesDate(weird, "2026-12-25")).toBe(false);
    });
  });

  describe("R22 eligibility and places", () => {
    it("R22-a: passenger cannot publish", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ driverId: "u-3" })), state);
    });
    it("R22-b: pending driver cannot publish", () => {
      const { state, userId } = stateWithPendingDriver();
      expect(publishRide(state, baseInput({ driverId: userId })).ok).toBe(false);
      expect(state.rides.length).toBe(2);
    });
    it("R22-c: unknown driver cannot publish", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ driverId: "u-999" })), state);
    });
    it("R22-d: unverified vehicle cannot publish", () => {
      const state = seed();
      state.vehicles[0].verified = false;
      expectRefused(publishRide(state, baseInput()), state);
    });
    it("R22-e: unknown from area is refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ fromAreaId: "nowhere" })), state);
    });
    it("R22-f: unknown to area is refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ toAreaId: "nowhere" })), state);
    });
    it("R22-g: same from and to area is refused", () => {
      const state = seed();
      expectRefused(
        publishRide(state, baseInput({ fromAreaId: "saddar", toAreaId: "saddar" })),
        state,
      );
    });
  });

  describe("R23 schedule and time", () => {
    it("R23-a: unknown schedule type is refused", () => {
      const state = seed();
      expectRefused(
        publishRide(state, baseInput({ scheduleType: "monthly" as unknown as ScheduleType })),
        state,
      );
    });
    it("R23-b: weekdays empty days refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ scheduleType: "weekdays", days: [] })), state);
    });
    it("R23-c: weekdays duplicate days refused", () => {
      const state = seed();
      expectRefused(
        publishRide(state, baseInput({ scheduleType: "weekdays", days: ["Mon", "Mon"] })),
        state,
      );
    });
    it("R23-d: weekdays unknown day refused", () => {
      const state = seed();
      expectRefused(
        publishRide(
          state,
          baseInput({ scheduleType: "weekdays", days: ["Funday"] as unknown as Ride["days"] }),
        ),
        state,
      );
    });
    it("R23-e: weekdays days stored in week order", () => {
      const state = seed();
      const res = publishRide(state, baseInput({ scheduleType: "weekdays", days: ["Fri", "Mon"] }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.days).toEqual(["Mon", "Fri"]);
    });
    it("R23-f: daily ignores days and date", () => {
      const res = publishRide(
        seed(),
        baseInput({ scheduleType: "daily", days: ["Mon"], date: "2026-12-30" }),
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.days).toEqual([]);
      expect(res.data.date).toBeUndefined();
    });
    it("R23-g: oneoff today is allowed", () => {
      const res = publishRide(seed(), baseInput({ scheduleType: "oneoff", date: TODAY }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.date).toBe(TODAY);
    });
    it("R23-h: oneoff tomorrow is allowed", () => {
      const res = publishRide(seed(), baseInput({ scheduleType: "oneoff", date: "2026-12-26" }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.date).toBe("2026-12-26");
    });
    it("R23-i: oneoff yesterday refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ scheduleType: "oneoff", date: "2026-12-24" })), state);
    });
    it("R23-j: oneoff missing date refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ scheduleType: "oneoff" })), state);
    });
    it("R23-k: oneoff impossible date refused", () => {
      const state = seed();
      expectRefused(
        publishRide(state, baseInput({ scheduleType: "oneoff", date: "2026-02-30" })),
        state,
      );
    });
    it("R23-l: oneoff keeps date and drops days", () => {
      const res = publishRide(
        seed(),
        baseInput({ scheduleType: "oneoff", date: "2026-12-31", days: ["Mon"] }),
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.date).toBe("2026-12-31");
      expect(res.data.days).toEqual([]);
    });
    it("R23-m: time 00:00 accepted", () => {
      expect(publishRide(seed(), baseInput({ time: "00:00" })).ok).toBe(true);
    });
    it("R23-n: time 23:59 accepted", () => {
      expect(publishRide(seed(), baseInput({ time: "23:59" })).ok).toBe(true);
    });
    it("R23-o: time 24:00 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ time: "24:00" })), state);
    });
    it("R23-p: time 7:30 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ time: "7:30" })), state);
    });
    it("R23-q: time 07:60 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ time: "07:60" })), state);
    });
    it("R23-r: time 0730 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ time: "0730" })), state);
    });
  });

  describe("R24 seats, fare, radii and flags", () => {
    it("R24-a: 0 seats refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ seatsTotal: 0 })), state);
    });
    it("R24-b: 1 seat accepted", () => {
      expect(publishRide(seed(), baseInput({ seatsTotal: 1 })).ok).toBe(true);
    });
    it("R24-c: 6 seats accepted", () => {
      expect(publishRide(seed(), baseInput({ seatsTotal: 6 })).ok).toBe(true);
    });
    it("R24-d: 7 seats refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ seatsTotal: 7 })), state);
    });
    it("R24-e: fractional seats refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ seatsTotal: 3.5 })), state);
    });
    it("R24-f: seats above vehicle capacity refused", () => {
      const { state, userId } = stateWithTwoSeatDriver();
      const two = publishRide(state, baseInput({ driverId: userId, seatsTotal: 2 }));
      expect(two.ok).toBe(true);
      const three = publishRide(two.ok ? two.state : state, baseInput({ driverId: userId, seatsTotal: 3 }));
      expect(three.ok).toBe(false);
    });
    it("R24-g: fare 49 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ farePerSeat: 49 })), state);
    });
    it("R24-h: fare 50 accepted", () => {
      expect(publishRide(seed(), baseInput({ farePerSeat: 50 })).ok).toBe(true);
    });
    it("R24-i: fare 5000 accepted", () => {
      expect(publishRide(seed(), baseInput({ farePerSeat: 5000 })).ok).toBe(true);
    });
    it("R24-j: fare 5001 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ farePerSeat: 5001 })), state);
    });
    it("R24-k: fractional fare refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ farePerSeat: 100.5 })), state);
    });
    it("R24-l: pickup radius 2 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ pickupRadiusKm: 2 })), state);
    });
    it("R24-m: pickup radius 3 accepted", () => {
      expect(publishRide(seed(), baseInput({ pickupRadiusKm: 3 })).ok).toBe(true);
    });
    it("R24-n: pickup radius 10 accepted", () => {
      expect(publishRide(seed(), baseInput({ pickupRadiusKm: 10 })).ok).toBe(true);
    });
    it("R24-o: pickup radius 11 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ pickupRadiusKm: 11 })), state);
    });
    it("R24-p: fractional pickup radius refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ pickupRadiusKm: 4.5 })), state);
    });
    it("R24-q: drop radius 2 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ dropRadiusKm: 2 })), state);
    });
    it("R24-r: drop radius 3 accepted", () => {
      expect(publishRide(seed(), baseInput({ dropRadiusKm: 3 })).ok).toBe(true);
    });
    it("R24-s: drop radius 10 accepted", () => {
      expect(publishRide(seed(), baseInput({ dropRadiusKm: 10 })).ok).toBe(true);
    });
    it("R24-t: drop radius 11 refused", () => {
      const state = seed();
      expectRefused(publishRide(state, baseInput({ dropRadiusKm: 11 })), state);
    });
    it("R24-u: flags default to false", () => {
      const res = publishRide(seed(), baseInput());
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.womenOnly).toBe(false);
      expect(res.data.ac).toBe(false);
    });
    it("R24-v: flags true are stored", () => {
      const res = publishRide(seed(), baseInput({ womenOnly: true, ac: true }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.womenOnly).toBe(true);
      expect(res.data.ac).toBe(true);
    });
  });

  describe("R25 publishing a ride", () => {
    it("R25-a: publish stores full ride with next id", () => {
      const res = publishRide(
        seed(),
        baseInput({
          fromAreaId: "gulshan-e-iqbal",
          toAreaId: "saddar",
          scheduleType: "weekdays",
          days: ["Mon", "Wed"],
          date: "2026-12-30",
          time: "09:15",
          seatsTotal: 3,
          farePerSeat: 250,
          pickupRadiusKm: 4,
          dropRadiusKm: 7,
          womenOnly: true,
          ac: true,
          now: NOW,
        }),
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data).toEqual({
        id: "r-3",
        driverId: "u-1",
        vehicleId: "v-1",
        fromAreaId: "gulshan-e-iqbal",
        toAreaId: "saddar",
        scheduleType: "weekdays",
        days: ["Mon", "Wed"],
        date: undefined,
        time: "09:15",
        seatsTotal: 3,
        seatsAvailable: 3,
        farePerSeat: 250,
        pickupRadiusKm: 4,
        dropRadiusKm: 7,
        womenOnly: true,
        ac: true,
        status: "active",
        createdAt: NOW,
      });
      expect(res.data.date).toBeUndefined();
    });
    it("R25-b: createdAt defaults to ISO timestamp", () => {
      const input = baseInput();
      delete input.now;
      const res = publishRide(seed(), input);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.data.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
    it("R25-c: publish leaves input and seeded rides unchanged", () => {
      const state = seed();
      const originalRides = structuredClone(state.rides);
      const snapshot = JSON.stringify(state);
      const res = publishRide(state, baseInput());
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(JSON.stringify(state)).toBe(snapshot);
      expect(state.rides.length).toBe(2);
      expect(res.state.rides.length).toBe(3);
      expect(res.state.rides[0]).toEqual(originalRides[0]);
      expect(res.state.rides[1]).toEqual(originalRides[1]);
    });
    it("R25-d: two publishes get r-3 and r-4", () => {
      const first = publishRide(seed(), baseInput());
      expect(first.ok).toBe(true);
      if (!first.ok) return;
      expect(first.data.id).toBe("r-3");
      const second = publishRide(first.state, baseInput({ time: "10:00" }));
      expect(second.ok).toBe(true);
      if (!second.ok) return;
      expect(second.data.id).toBe("r-4");
    });
    it("R25-e: refusal changes nothing", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      const res = publishRide(state, baseInput({ farePerSeat: 49 }));
      expect(res.ok).toBe(false);
      if (res.ok) return;
      expect(JSON.stringify(state)).toBe(snapshot);
      expect(state.rides.length).toBe(2);
      expect(state.bookings.length).toBe(1);
      expect(state.users.length).toBe(3);
      expect(state.vehicles.length).toBe(2);
    });
  });

  describe("R26 rideById", () => {
    it("R26-a: rideById returns seeded ride", () => {
      const state = seed();
      expect(rideById(state, "r-1")).toEqual(state.rides[0]);
      expect(rideById(state, "r-1")?.fromAreaId).toBe("gulshan-e-iqbal");
      expect(rideById(state, "r-1")?.toAreaId).toBe("korangi");
    });
    it("R26-b: rideById unknown returns undefined", () => {
      expect(rideById(seed(), "r-999")).toBeUndefined();
    });
    it("R26-c: rideById does not mutate state", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      rideById(state, "r-1");
      rideById(state, "r-999");
      expect(JSON.stringify(state)).toBe(snapshot);
    });
  });

  describe("R27 ridesForDriver", () => {
    it("R27-a: ridesForDriver returns only own rides", () => {
      const state = seed();
      expect(ridesForDriver(state, "u-1").map((r) => r.id)).toEqual(["r-1"]);
    });
    it("R27-b: ridesForDriver unknown driver is empty", () => {
      expect(ridesForDriver(seed(), "u-999")).toEqual([]);
    });
    it("R27-c: ridesForDriver newest first", () => {
      const res = publishRide(seed(), baseInput({ driverId: "u-2", now: "2026-12-26T10:00:00.000Z" }));
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(ridesForDriver(res.state, "u-2").map((r) => r.id)).toEqual(["r-3", "r-2"]);
    });
    it("R27-d: ridesForDriver same time ordered by id descending", () => {
      const first = publishRide(seed(), baseInput({ driverId: "u-2", now: "2026-12-26T10:00:00.000Z" }));
      expect(first.ok).toBe(true);
      if (!first.ok) return;
      const second = publishRide(
        first.state,
        baseInput({ driverId: "u-2", time: "10:00", now: "2026-12-26T10:00:00.000Z" }),
      );
      expect(second.ok).toBe(true);
      if (!second.ok) return;
      expect(ridesForDriver(second.state, "u-2").map((r) => r.id)).toEqual(["r-4", "r-3", "r-2"]);
    });
    it("R27-e: ridesForDriver does not mutate state", () => {
      const state = seed();
      const snapshot = JSON.stringify(state);
      ridesForDriver(state, "u-2");
      expect(JSON.stringify(state)).toBe(snapshot);
    });
  });
});
