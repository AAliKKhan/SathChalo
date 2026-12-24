import { describe, expect, it } from "vitest";
import {
  bookRide,
  bookingsForDriver,
  bookingsForPassenger,
  createSeedState,
  publishRide,
  ridesForDriver,
  type AppState,
} from "@/lib/sathchalo";

const TODAY = "2026-12-25";
const NOW = "2026-12-25T04:00:00.000Z";

describe("R42 seed timestamps", () => {
  it("R42-a: seed timestamps sit on the previous evening", () => {
    const state = createSeedState(TODAY);
    expect(state.drivers.map((d) => d.verifiedAt)).toEqual([
      "2026-12-24T18:00:00.000Z",
      "2026-12-24T18:00:00.000Z",
    ]);
    expect(state.rides.map((r) => r.createdAt)).toEqual([
      "2026-12-24T18:00:00.000Z",
      "2026-12-24T18:00:00.000Z",
    ]);
    expect(state.bookings[0].createdAt).toBe("2026-12-24T18:30:00.000Z");
    expect(state.bookings[0].travelDate).toBe(TODAY);
  });

  it("R42-b: a new booking sorts ahead of the seeded booking for passenger and driver", () => {
    const booked = bookRide(createSeedState(TODAY), {
      rideId: "r-1",
      passengerId: "u-3",
      pickupAreaId: "nipa",
      dropAreaId: "korangi",
      seats: 1,
      travelDate: TODAY,
      paymentMethod: "cash",
      today: TODAY,
      now: NOW,
    });
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;
    const state: AppState = booked.state;
    expect(state.bookings.find((b) => b.id === "b-2")?.createdAt).toBe(NOW);
    expect(bookingsForPassenger(state, "u-3").map((b) => b.id)).toEqual(["b-2", "b-1"]);
    expect(bookingsForDriver(state, "u-1").map((b) => b.id)).toEqual(["b-2", "b-1"]);
  });

  it("R42-c: a new ride sorts ahead of the seeded ride", () => {
    const published = publishRide(createSeedState(TODAY), {
      driverId: "u-1",
      fromAreaId: "gulshan-e-iqbal",
      toAreaId: "korangi",
      scheduleType: "daily",
      time: "09:00",
      seatsTotal: 2,
      farePerSeat: 200,
      pickupRadiusKm: 5,
      dropRadiusKm: 5,
      today: TODAY,
      now: NOW,
    });
    expect(published.ok).toBe(true);
    if (!published.ok) return;
    expect(ridesForDriver(published.state, "u-1").map((r) => r.id)).toEqual(["r-3", "r-1"]);
  });

  it("R42-d: seed date rollover handles year start and leap day", () => {
    const newYear = createSeedState("2026-01-01");
    expect(newYear.drivers[0].verifiedAt).toBe("2025-12-31T18:00:00.000Z");
    expect(newYear.rides[0].createdAt).toBe("2025-12-31T18:00:00.000Z");
    expect(newYear.bookings[0].createdAt).toBe("2025-12-31T18:30:00.000Z");

    const leap = createSeedState("2024-03-01");
    expect(leap.drivers[0].verifiedAt).toBe("2024-02-29T18:00:00.000Z");
    expect(leap.rides[0].createdAt).toBe("2024-02-29T18:00:00.000Z");
    expect(leap.bookings[0].createdAt).toBe("2024-02-29T18:30:00.000Z");
  });
});
