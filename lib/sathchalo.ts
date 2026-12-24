import { getArea } from "./areas";

export const STATE_VERSION = 1;
export const DEMO_OTP = "1234";

export const DEMO_DRIVER_PHONE = "03001234567";
export const DEMO_DRIVER_2_PHONE = "03019876543";
export const DEMO_PASSENGER_PHONE = "03007654321";

export type Role = "driver" | "passenger";
export type ScheduleType = "daily" | "weekdays" | "oneoff";
export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
export const WEEKDAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export type PaymentMethod = "online" | "cash";

export interface User {
  id: string;
  role: Role;
  name: string;
  phone: string;
}

export interface DriverProfile {
  id: string;
  userId: string;
  cnicMasked: string;
  licenseNo: string;
  status: "pending" | "verified";
  verifiedAt?: string;
}

export interface Vehicle {
  id: string;
  driverId: string;
  make: string;
  model: string;
  color: string;
  plate: string;
  seats: number;
  verified: boolean;
}

export interface Ride {
  id: string;
  driverId: string;
  vehicleId: string;
  fromAreaId: string;
  toAreaId: string;
  scheduleType: ScheduleType;
  days: Weekday[];
  date?: string;
  time: string;
  seatsTotal: number;
  seatsAvailable: number;
  farePerSeat: number;
  pickupRadiusKm: number;
  dropRadiusKm: number;
  womenOnly: boolean;
  ac: boolean;
  status: "active" | "full";
  createdAt: string;
}

export interface Booking {
  id: string;
  rideId: string;
  driverId: string;
  passengerId: string;
  travelDate: string;
  pickupAreaId: string;
  dropAreaId: string;
  seats: number;
  fareSubtotal: number;
  platformFee: number;
  fareTotal: number;
  driverEarning: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pay_on_ride";
  status: "confirmed" | "cancelled";
  refundAmount: number;
  refundStatus: "refunded" | "none";
  createdAt: string;
}

export interface Session {
  userId: string;
  role: Role;
}

export interface AppState {
  version: number;
  users: User[];
  drivers: DriverProfile[];
  vehicles: Vehicle[];
  rides: Ride[];
  bookings: Booking[];
  session: Session | null;
}

export type Result<T> =
  | { ok: true; data: T; state: AppState }
  | { ok: false; error: string };

export interface FareQuote {
  fareSubtotal: number;
  platformFee: number;
  fareTotal: number;
  driverEarning: number;
}

export interface RadiusCheck {
  ok: boolean;
  pickupDistanceKm: number;
  dropDistanceKm: number;
  pickupOk: boolean;
  dropOk: boolean;
  message: string;
}

const fail = <T>(error: string): Result<T> => ({ ok: false, error });

export function nextId(prefix: string, ids: string[]): string {
  let max = 0;
  for (const id of ids) {
    const match = /-(\d+)$/.exec(id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `${prefix}-${max + 1}`;
}

export function todayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function emptyState(): AppState {
  return {
    version: STATE_VERSION,
    users: [],
    drivers: [],
    vehicles: [],
    rides: [],
    bookings: [],
    session: null,
  };
}

export function isOtpValid(code: string): boolean {
  return String(code).trim() === DEMO_OTP;
}

export function normalizePhone(input: string): string | null {
  const digits = String(input ?? "").replace(/[\s-]/g, "");
  return /^03\d{9}$/.test(digits) ? digits : null;
}

export function userById(state: AppState, userId: string): User | undefined {
  return state.users.find((u) => u.id === userId);
}

export function login(
  state: AppState,
  input: { role: Role; phone: string; name?: string; otp: string; now?: string },
): Result<User> {
  if (input.role !== "driver" && input.role !== "passenger") {
    return fail("Choose whether you are a driver or a passenger.");
  }
  const phone = normalizePhone(input.phone);
  if (!phone) {
    return fail("Enter a valid Pakistani mobile number like 03001234567.");
  }
  if (!isOtpValid(input.otp)) {
    return fail("Incorrect OTP. For this demo the OTP is 1234.");
  }

  const next = structuredClone(state);
  const existing = next.users.find((u) => u.phone === phone && u.role === input.role);
  let user: User;

  if (existing) {
    user = existing;
  } else {
    const name = String(input.name ?? "").trim();
    if (name.length < 2 || name.length > 40) {
      return fail("Enter your name (2 to 40 characters).");
    }
    user = { id: nextId("u", next.users.map((u) => u.id)), role: input.role, name, phone };
    next.users.push(user);
  }

  next.session = { userId: user.id, role: user.role };
  return { ok: true, data: user, state: next };
}

export function logout(state: AppState): AppState {
  const next = structuredClone(state);
  next.session = null;
  return next;
}

export function demoLogin(state: AppState, role: Role): Result<User> {
  const phone = role === "driver" ? DEMO_DRIVER_PHONE : role === "passenger" ? DEMO_PASSENGER_PHONE : "";
  const user = state.users.find((u) => u.phone === phone && u.role === role);
  if (!user) {
    return fail("Demo account is missing. Reset demo data and try again.");
  }
  const next = structuredClone(state);
  next.session = { userId: user.id, role: user.role };
  return { ok: true, data: user, state: next };
}

export function createSeedState(today: string): AppState {
  const state = emptyState();
  state.users = [
    { id: "u-1", role: "driver", name: "Ahmed Raza", phone: DEMO_DRIVER_PHONE },
    { id: "u-2", role: "driver", name: "Fatima Noor", phone: DEMO_DRIVER_2_PHONE },
    { id: "u-3", role: "passenger", name: "Sara Khan", phone: DEMO_PASSENGER_PHONE },
  ];
  state.drivers = [
    {
      id: "d-1",
      userId: "u-1",
      cnicMasked: "42101-*******-7",
      licenseNo: "KHI-DL-44121",
      status: "verified",
      verifiedAt: `${today}T06:00:00.000Z`,
    },
    {
      id: "d-2",
      userId: "u-2",
      cnicMasked: "42201-*******-2",
      licenseNo: "KHI-DL-90032",
      status: "verified",
      verifiedAt: `${today}T06:00:00.000Z`,
    },
  ];
  state.vehicles = [
    {
      id: "v-1",
      driverId: "u-1",
      make: "Toyota",
      model: "Corolla",
      color: "White",
      plate: "AKN-421",
      seats: 6,
      verified: true,
    },
    {
      id: "v-2",
      driverId: "u-2",
      make: "Suzuki",
      model: "Cultus",
      color: "Silver",
      plate: "BJK-812",
      seats: 6,
      verified: true,
    },
  ];
  state.rides = [
    {
      id: "r-1",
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
      createdAt: `${today}T05:00:00.000Z`,
    },
    {
      id: "r-2",
      driverId: "u-2",
      vehicleId: "v-2",
      fromAreaId: "north-nazimabad",
      toAreaId: "clifton",
      scheduleType: "daily",
      days: [],
      time: "08:00",
      seatsTotal: 6,
      seatsAvailable: 6,
      farePerSeat: 200,
      pickupRadiusKm: 5,
      dropRadiusKm: 5,
      womenOnly: true,
      ac: true,
      status: "active",
      createdAt: `${today}T05:00:00.000Z`,
    },
  ];
  state.bookings = [
    {
      id: "b-1",
      rideId: "r-1",
      driverId: "u-1",
      passengerId: "u-3",
      travelDate: today,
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
      createdAt: `${today}T06:30:00.000Z`,
    },
  ];
  return state;
}

const notBuilt = (): never => {
  throw new Error("Not built yet");
};

type RegisterVehicleInput = { make: string; model: string; color: string; plate: string; seats: number };

export function maskCnic(cnic: string): string | null {
  const digits = String(cnic ?? "").replace(/[\s-]/g, "");
  if (!/^\d{13}$/.test(digits)) return null;
  return `${digits.slice(0, 5)}-*******-${digits.slice(12)}`;
}

export function normalizeLicense(value: string): string | null {
  const normalized = String(value ?? "").trim().toUpperCase();
  return /^[A-Z0-9-]{5,20}$/.test(normalized) ? normalized : null;
}

export function normalizePlate(value: string): string | null {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,10}$/.test(normalized)) return null;
  if (!/[A-Z]/.test(normalized) || !/[0-9]/.test(normalized)) return null;
  return normalized;
}

export function driverForUser(state: AppState, userId: string): DriverProfile | undefined {
  return state.drivers.find((d) => d.userId === userId);
}

export function vehicleForDriver(state: AppState, driverId: string): Vehicle | undefined {
  return state.vehicles.find((v) => v.driverId === driverId);
}

export function registerDriver(
  state: AppState,
  input: {
    userId: string;
    cnic: string;
    licenseNo: string;
    vehicle: RegisterVehicleInput;
    now?: string;
  },
): Result<{ driver: DriverProfile; vehicle: Vehicle }> {
  void input.now;
  const user = userById(state, input.userId);
  if (!user) return fail("Sign in as a driver before registering.");
  if (user.role !== "driver") return fail("Only driver accounts can register a vehicle.");
  if (driverForUser(state, user.id)) return fail("This driver is already registered.");

  const cnicMasked = maskCnic(input.cnic);
  if (!cnicMasked) return fail("Enter a valid 13-digit CNIC.");

  const licenseNo = normalizeLicense(input.licenseNo);
  if (!licenseNo) {
    return fail("Enter a valid license number (5 to 20 letters, numbers or dashes).");
  }

  const vehicle = input.vehicle;
  const make = String(vehicle?.make ?? "").trim();
  const model = String(vehicle?.model ?? "").trim();
  const color = String(vehicle?.color ?? "").trim();
  if (!make || make.length > 30) return fail("Vehicle make is required (up to 30 characters).");
  if (!model || model.length > 30) return fail("Vehicle model is required (up to 30 characters).");
  if (!color || color.length > 30) return fail("Vehicle color is required (up to 30 characters).");

  const plate = normalizePlate(vehicle?.plate ?? "");
  if (!plate) {
    return fail(
      "Enter a valid plate number (4 to 10 letters, numbers or dashes, with at least one letter and one digit).",
    );
  }

  const seats = vehicle?.seats;
  if (!Number.isInteger(seats) || seats < 2 || seats > 6) {
    return fail("Vehicle seats must be a whole number from 2 to 6.");
  }

  if (state.vehicles.some((v) => v.plate === plate)) {
    return fail("This plate number is already registered.");
  }

  const next = structuredClone(state);
  const driver: DriverProfile = {
    id: nextId("d", next.drivers.map((d) => d.id)),
    userId: user.id,
    cnicMasked,
    licenseNo,
    status: "pending",
  };
  const newVehicle: Vehicle = {
    id: nextId("v", next.vehicles.map((v) => v.id)),
    driverId: user.id,
    make,
    model,
    color,
    plate,
    seats,
    verified: false,
  };
  next.drivers.push(driver);
  next.vehicles.push(newVehicle);
  return { ok: true, data: { driver, vehicle: newVehicle }, state: next };
}

export function verifyDriver(
  state: AppState,
  userId: string,
  now: string = new Date().toISOString(),
): Result<{ driver: DriverProfile; vehicle: Vehicle }> {
  const profile = driverForUser(state, userId);
  if (!profile) return fail("No driver profile found for this account.");
  if (profile.status === "verified") return fail("This driver is already verified.");
  if (!vehicleForDriver(state, userId)) return fail("No vehicle found for this driver.");

  const next = structuredClone(state);
  const nextProfile = driverForUser(next, userId)!;
  const nextVehicle = vehicleForDriver(next, userId)!;
  nextProfile.status = "verified";
  nextProfile.verifiedAt = now;
  nextVehicle.verified = true;

  return { ok: true, data: { driver: nextProfile, vehicle: nextVehicle }, state: next };
}

export function canPublishRides(state: AppState, userId: string): boolean {
  const profile = driverForUser(state, userId);
  if (!profile || profile.status !== "verified") return false;
  return Boolean(vehicleForDriver(state, userId)?.verified);
}

export function isValidDateISO(dateISO: string): boolean {
  void dateISO;
  return notBuilt();
}

export function weekdayOf(dateISO: string): Weekday | null {
  void dateISO;
  return notBuilt();
}

export function matchesDate(ride: Ride, dateISO: string): boolean {
  void ride;
  void dateISO;
  return notBuilt();
}

export function describeSchedule(ride: Ride): string {
  void ride;
  return notBuilt();
}

export function publishRide(
  state: AppState,
  input: {
    driverId: string;
    fromAreaId: string;
    toAreaId: string;
    scheduleType: ScheduleType;
    days?: Weekday[];
    date?: string;
    time: string;
    seatsTotal: number;
    farePerSeat: number;
    pickupRadiusKm: number;
    dropRadiusKm: number;
    womenOnly?: boolean;
    ac?: boolean;
    today: string;
    now?: string;
  },
): Result<Ride> {
  void state;
  void input;
  return notBuilt();
}

export function rideById(state: AppState, rideId: string): Ride | undefined {
  void state;
  void rideId;
  return notBuilt();
}

export function ridesForDriver(state: AppState, driverId: string): Ride[] {
  void state;
  void driverId;
  return notBuilt();
}
