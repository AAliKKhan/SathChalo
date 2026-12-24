import { describe, expect, it } from "vitest";
import {
  createSeedState,
  demoLogin,
  emptyState,
  isOtpValid,
  login,
  logout,
  normalizePhone,
  type AppState,
  type Result,
} from "@/lib/sathchalo";

const TODAY = "2026-12-25";
const NOW = "2026-12-25T09:00:00.000Z";

function ok<T>(res: Result<T>): { data: T; state: AppState } {
  if (!res.ok) throw new Error(res.error);
  return res;
}

function newPassenger(otp = "1234") {
  return login(emptyState(), {
    role: "passenger",
    phone: "03001112223",
    name: "Ali Khan",
    otp,
    now: NOW,
  });
}

describe("01 accounts", () => {
  it("R1-a: phone with a dash is normalized", () => {
    expect(normalizePhone("0300-1234567")).toBe("03001234567");
  });

  it("R1-b: phone with spaces and padding is normalized", () => {
    expect(normalizePhone(" 0300 123 4567 ")).toBe("03001234567");
  });

  it("R1-c: 10-digit phone is refused", () => {
    expect(normalizePhone("0300123456")).toBeNull();
  });

  it("R1-d: 12-digit phone is refused", () => {
    expect(normalizePhone("030012345678")).toBeNull();
  });

  it("R1-e: phone not starting with 03 is refused", () => {
    expect(normalizePhone("04001234567")).toBeNull();
  });

  it("R1-f: sign-in with an invalid phone changes nothing", () => {
    const state = createSeedState(TODAY);
    const res = login(state, { role: "passenger", phone: "12345", name: "Ali Khan", otp: "1234" });
    expect(res.ok).toBe(false);
    expect(state.users).toHaveLength(3);
    expect(state.session).toBeNull();
  });

  it("R2-a: existing driver signs in to the same account", () => {
    const state = createSeedState(TODAY);
    const res = ok(login(state, { role: "driver", phone: "0300-1234567", otp: "1234", now: NOW }));
    expect(res.data.id).toBe("u-1");
    expect(res.data.name).toBe("Ahmed Raza");
    expect(res.state.users).toHaveLength(3);
  });

  it("R2-b: same phone as passenger gets a separate account", () => {
    const state = createSeedState(TODAY);
    const res = ok(
      login(state, { role: "passenger", phone: "03001234567", name: "Ali Khan", otp: "1234", now: NOW }),
    );
    expect(res.data.role).toBe("passenger");
    expect(res.data.phone).toBe("03001234567");
    expect(res.data.id).not.toBe("u-1");
    expect(res.state.users).toHaveLength(4);
    expect(res.state.users.find((u) => u.id === "u-1")).toMatchObject({
      role: "driver",
      name: "Ahmed Raza",
    });
  });

  it("R2-c: existing account ignores a different name", () => {
    const first = ok(
      login(emptyState(), { role: "passenger", phone: "03001112223", name: "Ali Khan", otp: "1234" }),
    );
    const second = ok(
      login(first.state, { role: "passenger", phone: "03001112223", name: "Other Name", otp: "1234" }),
    );
    expect(second.data.id).toBe(first.data.id);
    expect(second.data.name).toBe("Ali Khan");
    expect(second.state.users).toHaveLength(1);
  });

  it("R3-a: new account with empty name is refused", () => {
    const state = emptyState();
    const res = login(state, { role: "passenger", phone: "03001112223", name: "", otp: "1234" });
    expect(res.ok).toBe(false);
    expect(state.users).toHaveLength(0);
    expect(state.session).toBeNull();
  });

  it("R3-b: 1-character name is refused", () => {
    const state = emptyState();
    const res = login(state, { role: "passenger", phone: "03001112223", name: "A", otp: "1234" });
    expect(res.ok).toBe(false);
    expect(state.users).toHaveLength(0);
  });

  it("R3-c: 2-character name is accepted", () => {
    const res = ok(
      login(emptyState(), { role: "passenger", phone: "03001112223", name: "Al", otp: "1234" }),
    );
    expect(res.data.name).toBe("Al");
  });

  it("R3-d: 40-character name is accepted", () => {
    const name = "A".repeat(40);
    const res = ok(
      login(emptyState(), { role: "passenger", phone: "03001112223", name, otp: "1234" }),
    );
    expect(res.data.name).toBe(name);
  });

  it("R3-e: 41-character name is refused", () => {
    const state = emptyState();
    const res = login(state, {
      role: "passenger",
      phone: "03001112223",
      name: "A".repeat(41),
      otp: "1234",
    });
    expect(res.ok).toBe(false);
    expect(state.users).toHaveLength(0);
  });

  it("R3-f: name is stored trimmed", () => {
    const res = ok(
      login(emptyState(), { role: "passenger", phone: "03001112223", name: "  Ali  ", otp: "1234" }),
    );
    expect(res.data.name).toBe("Ali");
  });

  it("R4-a: wrong OTP is refused and saves nothing", () => {
    const state = emptyState();
    const res = newPassenger("1233");
    expect(res.ok).toBe(false);
    expect(state.users).toHaveLength(0);
    expect(state.session).toBeNull();
  });

  it("R4-b: demo OTP 1234 signs in a new account", () => {
    const res = ok(newPassenger("1234"));
    expect(res.data.id).toBe("u-1");
    expect(res.state.users).toHaveLength(1);
    expect(res.state.session).toEqual({ userId: res.data.id, role: "passenger" });
  });

  it("R4-c: OTP 1234 with spaces is valid", () => {
    expect(isOtpValid(" 1234 ")).toBe(true);
    expect(isOtpValid("1234")).toBe(true);
  });

  it("R4-d: other OTP codes are invalid", () => {
    expect(isOtpValid("1233")).toBe(false);
    expect(isOtpValid("")).toBe(false);
    expect(isOtpValid("12345")).toBe(false);
  });

  it("R5-a: sign-in sets session with user and role", () => {
    const res = ok(newPassenger("1234"));
    expect(res.state.session).toEqual({ userId: res.data.id, role: "passenger" });
  });

  it("R5-b: second sign-in replaces the session", () => {
    const state = createSeedState(TODAY);
    const sara = ok(login(state, { role: "passenger", phone: "03007654321", otp: "1234" }));
    expect(sara.state.session).toEqual({ userId: "u-3", role: "passenger" });
    const ahmed = ok(login(sara.state, { role: "driver", phone: "03001234567", otp: "1234" }));
    expect(ahmed.state.session).toEqual({ userId: "u-1", role: "driver" });
    expect(ahmed.state.users).toHaveLength(3);
  });

  it("R6-a: sign out clears only the session", () => {
    const state = createSeedState(TODAY);
    const signedIn = ok(login(state, { role: "passenger", phone: "03007654321", otp: "1234" }));
    const out = logout(signedIn.state);
    expect(out.session).toBeNull();
    expect(out.users).toHaveLength(3);
    expect(out.rides).toEqual(signedIn.state.rides);
    expect(out.bookings).toEqual(signedIn.state.bookings);
    expect(signedIn.state.session).not.toBeNull();
  });

  it("R8-a: seed has the three demo users", () => {
    const state = createSeedState(TODAY);
    expect(state.users).toEqual([
      { id: "u-1", role: "driver", name: "Ahmed Raza", phone: "03001234567" },
      { id: "u-2", role: "driver", name: "Fatima Noor", phone: "03019876543" },
      { id: "u-3", role: "passenger", name: "Sara Khan", phone: "03007654321" },
    ]);
  });

  it("R8-b: seed has verified drivers, vehicles and both rides", () => {
    const state = createSeedState(TODAY);
    expect(state.drivers).toHaveLength(2);
    expect(state.drivers.every((d) => d.status === "verified")).toBe(true);
    expect(state.vehicles).toHaveLength(2);
    expect(state.vehicles.every((v) => v.verified)).toBe(true);
    expect(state.rides).toHaveLength(2);

    const ahmed = state.rides.find((r) => r.id === "r-1");
    expect(ahmed).toMatchObject({
      driverId: "u-1",
      vehicleId: "v-1",
      fromAreaId: "gulshan-e-iqbal",
      toAreaId: "korangi",
      scheduleType: "daily",
      days: [],
      time: "07:30",
      seatsTotal: 6,
      seatsAvailable: 5,
      farePerSeat: 180,
      pickupRadiusKm: 5,
      dropRadiusKm: 5,
      womenOnly: false,
      ac: true,
      status: "active",
    });

    const fatima = state.rides.find((r) => r.id === "r-2");
    expect(fatima).toMatchObject({
      driverId: "u-2",
      vehicleId: "v-2",
      fromAreaId: "north-nazimabad",
      toAreaId: "clifton",
      scheduleType: "daily",
      time: "08:00",
      seatsTotal: 6,
      seatsAvailable: 6,
      farePerSeat: 200,
      pickupRadiusKm: 5,
      dropRadiusKm: 5,
      womenOnly: true,
      ac: true,
      status: "active",
    });
  });

  it("R8-c: seed has Sara's confirmed cash booking", () => {
    const state = createSeedState(TODAY);
    expect(state.bookings).toHaveLength(1);
    expect(state.bookings[0]).toMatchObject({
      id: "b-1",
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
    });
  });

  it("R9-a: demo driver shortcut signs in Ahmed", () => {
    const res = ok(demoLogin(createSeedState(TODAY), "driver"));
    expect(res.data.id).toBe("u-1");
    expect(res.state.session).toEqual({ userId: "u-1", role: "driver" });
  });

  it("R9-b: demo passenger shortcut signs in Sara", () => {
    const res = ok(demoLogin(createSeedState(TODAY), "passenger"));
    expect(res.data.id).toBe("u-3");
    expect(res.state.session).toEqual({ userId: "u-3", role: "passenger" });
  });

  it("R9-c: reset returns a fresh seed with no session", () => {
    const signedIn = ok(login(createSeedState(TODAY), { role: "passenger", phone: "03007654321", otp: "1234" }));
    const fresh = createSeedState(TODAY);
    expect(fresh.session).toBeNull();
    expect(fresh.users).toHaveLength(3);
    expect(fresh.bookings).toHaveLength(1);
    expect(fresh.rides.find((r) => r.id === "r-1")?.seatsAvailable).toBe(5);
    const other = createSeedState(TODAY);
    fresh.rides[0].seatsAvailable = 0;
    expect(other.rides[0].seatsAvailable).toBe(5);
    expect(signedIn.state.session).not.toBeNull();
  });
});
