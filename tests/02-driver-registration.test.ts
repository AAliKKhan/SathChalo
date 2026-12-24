import { describe, expect, it } from "vitest";
import {
  canPublishRides,
  createSeedState,
  driverForUser,
  emptyState,
  login,
  maskCnic,
  normalizeLicense,
  normalizePlate,
  registerDriver,
  verifyDriver,
  vehicleForDriver,
  type AppState,
  type Result,
} from "@/lib/sathchalo";

const TODAY = "2026-12-25";
const NOW = "2026-12-25T09:00:00.000Z";
const CNIC = "4210112345671";
const VEHICLE = { make: "Honda", model: "City", color: "Blue", plate: "HND-909", seats: 4 };

function ok<T>(res: Result<T>): { data: T; state: AppState } {
  if (!res.ok) throw new Error(res.error);
  return res;
}

function newDriver() {
  const res = ok(
    login(emptyState(), {
      role: "driver",
      phone: "03001112223",
      name: "Test Driver",
      otp: "1234",
      now: NOW,
    }),
  );
  return { state: res.state, userId: res.data.id };
}

function register(
  state: AppState,
  userId: string,
  overrides: { cnic?: string; licenseNo?: string; vehicle?: typeof VEHICLE } = {},
) {
  return registerDriver(state, {
    userId,
    cnic: overrides.cnic ?? CNIC,
    licenseNo: overrides.licenseNo ?? "KHI-DL-12345",
    vehicle: overrides.vehicle ?? VEHICLE,
    now: NOW,
  });
}

describe("02 driver registration", () => {
  it("R11-a: 13-digit CNIC is masked", () => {
    expect(maskCnic("4210112345671")).toBe("42101-*******-1");
  });

  it("R11-b: dashed CNIC is masked", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R11-c: CNIC with spaces is masked", () => {
    expect(maskCnic(" 42101 1234567 1 ")).toBe("42101-*******-1");
  });

  it("R11-d: 12-digit CNIC is refused", () => {
    expect(maskCnic("421011234567")).toBeNull();
  });

  it("R11-e: 14-digit CNIC is refused", () => {
    expect(maskCnic("42101123456789")).toBeNull();
  });

  it("R11-f: CNIC with a letter is refused", () => {
    expect(maskCnic("42101-1234567-X")).toBeNull();
  });

  it("R11-g: registration stores only the masked CNIC", () => {
    const { state, userId } = newDriver();
    const res = ok(register(state, userId));
    expect(res.data.driver.cnicMasked).toBe("42101-*******-1");
    expect(JSON.stringify(res.state)).not.toContain(CNIC);
  });

  it("R12-a: license is trimmed and uppercased", () => {
    expect(normalizeLicense(" khi-dl-12345 ")).toBe("KHI-DL-12345");
  });

  it("R12-b: 4-character license is refused", () => {
    expect(normalizeLicense("AB12")).toBeNull();
  });

  it("R12-c: 5-character license is accepted", () => {
    expect(normalizeLicense("AB123")).toBe("AB123");
  });

  it("R12-d: 20-character license is accepted", () => {
    const license = "A".repeat(19) + "1";
    expect(normalizeLicense(license)).toBe(license);
  });

  it("R12-e: 21-character license is refused", () => {
    expect(normalizeLicense("A".repeat(20) + "1")).toBeNull();
  });

  it("R12-f: license with an inner space is refused", () => {
    expect(normalizeLicense("AB 123")).toBeNull();
  });

  it("R12-g: license with an underscore is refused", () => {
    expect(normalizeLicense("AB_123")).toBeNull();
  });

  it("R12-h: bad license saves no profile or vehicle", () => {
    const { state, userId } = newDriver();
    const res = register(state, userId, { licenseNo: "AB" });
    expect(res.ok).toBe(false);
    expect(state.drivers).toHaveLength(0);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R13-a: empty vehicle make is refused", () => {
    const { state, userId } = newDriver();
    const res = register(state, userId, { vehicle: { ...VEHICLE, make: "   " } });
    expect(res.ok).toBe(false);
    expect(state.drivers).toHaveLength(0);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R13-b: 30-character model is accepted", () => {
    const { state, userId } = newDriver();
    const model = "M".repeat(30);
    const res = ok(register(state, userId, { vehicle: { ...VEHICLE, model } }));
    expect(res.data.vehicle.model).toBe(model);
  });

  it("R13-c: 31-character color is refused", () => {
    const { state, userId } = newDriver();
    const res = register(state, userId, { vehicle: { ...VEHICLE, color: "C".repeat(31) } });
    expect(res.ok).toBe(false);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R13-d: plate is trimmed and uppercased", () => {
    expect(normalizePlate(" akn-421 ")).toBe("AKN-421");
  });

  it("R13-e: 3-character plate is refused", () => {
    expect(normalizePlate("A12")).toBeNull();
  });

  it("R13-f: 4-character plate with letter and digit is accepted", () => {
    expect(normalizePlate("A-12")).toBe("A-12");
  });

  it("R13-g: 10-character plate is accepted", () => {
    expect(normalizePlate("ABC-123456")).toBe("ABC-123456");
  });

  it("R13-h: 11-character plate is refused", () => {
    expect(normalizePlate("ABC-1234567")).toBeNull();
  });

  it("R13-i: plate without a digit is refused", () => {
    expect(normalizePlate("ABCD")).toBeNull();
  });

  it("R13-j: plate without a letter is refused", () => {
    expect(normalizePlate("1234")).toBeNull();
  });

  it("R13-k: duplicate plate is refused and saves nothing", () => {
    const seed = createSeedState(TODAY);
    const joined = ok(login(seed, { role: "driver", phone: "03009998887", name: "New Driver", otp: "1234" }));
    const res = register(joined.state, joined.data.id, {
      vehicle: { ...VEHICLE, plate: "akn-421" },
    });
    expect(res.ok).toBe(false);
    expect(joined.state.drivers).toHaveLength(2);
    expect(joined.state.vehicles).toHaveLength(2);
    expect(driverForUser(joined.state, joined.data.id)).toBeUndefined();
  });

  it("R14-a: 1 seat is refused", () => {
    const { state, userId } = newDriver();
    const res = register(state, userId, { vehicle: { ...VEHICLE, seats: 1 } });
    expect(res.ok).toBe(false);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R14-b: 2 seats is accepted", () => {
    const { state, userId } = newDriver();
    const res = ok(register(state, userId, { vehicle: { ...VEHICLE, seats: 2 } }));
    expect(res.data.vehicle.seats).toBe(2);
  });

  it("R14-c: 6 seats is accepted", () => {
    const { state, userId } = newDriver();
    const res = ok(register(state, userId, { vehicle: { ...VEHICLE, seats: 6 } }));
    expect(res.data.vehicle.seats).toBe(6);
  });

  it("R14-d: 7 seats is refused", () => {
    const { state, userId } = newDriver();
    const res = register(state, userId, { vehicle: { ...VEHICLE, seats: 7 } });
    expect(res.ok).toBe(false);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R14-e: fractional seats are refused", () => {
    const { state, userId } = newDriver();
    const res = register(state, userId, { vehicle: { ...VEHICLE, seats: 3.5 } });
    expect(res.ok).toBe(false);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R15-a: unknown user cannot register", () => {
    const state = emptyState();
    const res = registerDriver(state, {
      userId: "u-404",
      cnic: CNIC,
      licenseNo: "KHI-DL-12345",
      vehicle: VEHICLE,
      now: NOW,
    });
    expect(res.ok).toBe(false);
    expect(state.users).toHaveLength(0);
    expect(state.drivers).toHaveLength(0);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R15-b: passenger account cannot register a vehicle", () => {
    const joined = ok(
      login(emptyState(), { role: "passenger", phone: "03001112223", name: "Test Passenger", otp: "1234" }),
    );
    const res = register(joined.state, joined.data.id);
    expect(res.ok).toBe(false);
    expect(joined.state.drivers).toHaveLength(0);
    expect(joined.state.vehicles).toHaveLength(0);
  });

  it("R15-c: already registered driver is refused", () => {
    const seed = createSeedState(TODAY);
    const before = structuredClone(seed);
    const res = register(seed, "u-1", { vehicle: { ...VEHICLE, plate: "NEW-777" } });
    expect(res.ok).toBe(false);
    expect(seed.drivers).toEqual(before.drivers);
    expect(seed.vehicles).toEqual(before.vehicles);
  });

  it("R15-d: valid registration creates pending driver and vehicle", () => {
    const { state, userId } = newDriver();
    const res = ok(register(state, userId));
    expect(state.drivers).toHaveLength(0);
    expect(res.state.drivers).toHaveLength(1);
    expect(res.state.vehicles).toHaveLength(1);
    expect(res.data.driver).toMatchObject({
      userId,
      cnicMasked: "42101-*******-1",
      licenseNo: "KHI-DL-12345",
      status: "pending",
    });
    expect(res.data.vehicle).toMatchObject({
      driverId: userId,
      make: "Honda",
      model: "City",
      color: "Blue",
      plate: "HND-909",
      seats: 4,
      verified: false,
    });
    expect(driverForUser(res.state, userId)?.status).toBe("pending");
    expect(vehicleForDriver(res.state, userId)?.verified).toBe(false);
  });

  it("R16-a: verification verifies driver and vehicle", () => {
    const { state, userId } = newDriver();
    const registered = ok(register(state, userId));
    const verified = ok(verifyDriver(registered.state, userId, NOW));
    expect(verified.data.driver.status).toBe("verified");
    expect(verified.data.driver.verifiedAt).toBe(NOW);
    expect(verified.data.vehicle.verified).toBe(true);
    expect(driverForUser(verified.state, userId)?.status).toBe("verified");
    expect(vehicleForDriver(verified.state, userId)?.verified).toBe(true);
  });

  it("R16-b: verifying a verified driver is refused", () => {
    const seed = createSeedState(TODAY);
    const before = structuredClone(seed);
    const res = verifyDriver(seed, "u-1", "2026-12-26T09:00:00.000Z");
    expect(res.ok).toBe(false);
    expect(seed.drivers).toEqual(before.drivers);
    expect(seed.vehicles).toEqual(before.vehicles);
  });

  it("R16-c: verifying an unknown user is refused", () => {
    const seed = createSeedState(TODAY);
    const before = structuredClone(seed);
    const res = verifyDriver(seed, "u-404", NOW);
    expect(res.ok).toBe(false);
    expect(seed.drivers).toEqual(before.drivers);
    expect(seed.vehicles).toEqual(before.vehicles);
  });

  it("R16-d: verifying a driver without a profile is refused", () => {
    const { state, userId } = newDriver();
    const res = verifyDriver(state, userId, NOW);
    expect(res.ok).toBe(false);
    expect(state.drivers).toHaveLength(0);
    expect(state.vehicles).toHaveLength(0);
  });

  it("R17-a: verified driver can publish", () => {
    expect(canPublishRides(createSeedState(TODAY), "u-1")).toBe(true);
  });

  it("R17-b: pending driver cannot publish", () => {
    const { state, userId } = newDriver();
    const registered = ok(register(state, userId));
    expect(canPublishRides(registered.state, userId)).toBe(false);
  });

  it("R17-c: driver without a profile cannot publish", () => {
    const { state, userId } = newDriver();
    expect(canPublishRides(state, userId)).toBe(false);
  });

  it("R17-d: passenger cannot publish", () => {
    const joined = ok(
      login(emptyState(), { role: "passenger", phone: "03001112223", name: "Test Passenger", otp: "1234" }),
    );
    expect(canPublishRides(joined.state, joined.data.id)).toBe(false);
  });

  it("R17-e: unknown account cannot publish", () => {
    expect(canPublishRides(createSeedState(TODAY), "u-404")).toBe(false);
  });
});
