import { getArea, type Area } from "./areas";
import { getSchool } from "./schools";

export const STATE_VERSION = 1;
export const DEMO_OTP = "1234";

export const DEMO_DRIVER_PHONE = "03001234567";
export const DEMO_DRIVER_2_PHONE = "03019876543";
export const DEMO_PASSENGER_PHONE = "03007654321";

export type Role = "driver" | "passenger";
export type RideCategory = "carpool" | "school";
export type Shift = "morning" | "afternoon" | "both";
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
  schoolAuthorized?: boolean;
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
  category?: RideCategory;
  schoolId?: string;
  shift?: Shift;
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
  childName?: string;
  childGrade?: string;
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

function previousDayISO(dateISO: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateISO ?? "").trim());
  if (!match) return dateISO;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(date.getTime())) return dateISO;
  date.setUTCDate(date.getUTCDate() - 1);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createSeedState(today: string): AppState {
  const seedDay = previousDayISO(today);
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
      verifiedAt: `${seedDay}T18:00:00.000Z`,
      schoolAuthorized: true,
    },
    {
      id: "d-2",
      userId: "u-2",
      cnicMasked: "42201-*******-2",
      licenseNo: "KHI-DL-90032",
      status: "verified",
      verifiedAt: `${seedDay}T18:00:00.000Z`,
      schoolAuthorized: false,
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
      category: "carpool",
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
      createdAt: `${seedDay}T18:00:00.000Z`,
    },
    {
      id: "r-2",
      driverId: "u-2",
      vehicleId: "v-2",
      fromAreaId: "north-nazimabad",
      toAreaId: "clifton",
      category: "carpool",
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
      createdAt: `${seedDay}T18:00:00.000Z`,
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
      createdAt: `${seedDay}T18:30:00.000Z`,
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

export function canPublishSchoolRides(state: AppState, userId: string): boolean {
  if (!canPublishRides(state, userId)) return false;
  return driverForUser(state, userId)?.schoolAuthorized === true;
}

export function monthlyFareEstimate(farePerSeat: number, seats: number = 1): number {
  return farePerSeat * seats * 22;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return leap ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function isValidDateISO(dateISO: string): boolean {
  if (typeof dateISO !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return false;
  const [year, month, day] = dateISO.split("-").map(Number);
  if (month < 1 || month > 12) return false;
  return day >= 1 && day <= daysInMonth(year, month);
}

const WEEKDAY_BY_INDEX: Weekday[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function weekdayOf(dateISO: string): Weekday | null {
  if (!isValidDateISO(dateISO)) return null;
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  return WEEKDAY_BY_INDEX[date.getUTCDay()];
}

export function matchesDate(ride: Ride, dateISO: string): boolean {
  if (!isValidDateISO(dateISO)) return false;
  switch (ride.scheduleType) {
    case "daily":
      return true;
    case "weekdays": {
      const weekday = weekdayOf(dateISO);
      return weekday !== null && ride.days.includes(weekday);
    }
    case "oneoff":
      return ride.date === dateISO;
    default:
      return false;
  }
}

export function describeSchedule(ride: Ride): string {
  if (ride.scheduleType === "daily") return "Daily";
  if (ride.scheduleType === "weekdays") {
    const ordered = WEEKDAYS.filter((d) => ride.days.includes(d));
    return ordered.length > 0 ? ordered.join(", ") : "No days";
  }
  if (ride.scheduleType === "oneoff") {
    return ride.date ? `One-off (${ride.date})` : "One-off";
  }
  return "Scheduled";
}

export function publishRide(
  state: AppState,
  input: {
    driverId: string;
    fromAreaId: string;
    toAreaId: string;
    category?: RideCategory;
    schoolId?: string;
    shift?: Shift;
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
  const category: RideCategory = input.category ?? "carpool";
  if (!canPublishRides(state, input.driverId)) {
    return fail("Only verified drivers with a verified vehicle can publish rides.");
  }

  const vehicle = vehicleForDriver(state, input.driverId)!;

  if (!getArea(input.fromAreaId)) return fail("Choose a valid pickup town.");

  let resolvedToAreaId = input.toAreaId;
  let schoolId: string | undefined;
  let shift: Shift | undefined;

  if (category === "school") {
    if (!canPublishSchoolRides(state, input.driverId)) {
      return fail("Only authorized school partners can publish school rides.");
    }
    const school = input.schoolId ? getSchool(input.schoolId) : undefined;
    if (!school) return fail("Choose a valid school destination.");
    if (input.shift !== "morning" && input.shift !== "afternoon" && input.shift !== "both") {
      return fail("Choose a shift (Morning, Afternoon, or Both).");
    }
    schoolId = school.id;
    shift = input.shift;
    resolvedToAreaId = school.id;
  } else {
    if (!getArea(input.toAreaId)) return fail("Choose a valid destination town.");
    if (input.fromAreaId === input.toAreaId) {
      return fail("Pickup and destination towns must be different.");
    }
  }

  const { scheduleType } = input;
  if (scheduleType !== "daily" && scheduleType !== "weekdays" && scheduleType !== "oneoff") {
    return fail("Choose daily, weekdays or one-off.");
  }

  let days: Weekday[] = [];
  let date: string | undefined;
  if (scheduleType === "weekdays") {
    const raw = Array.isArray(input.days) ? input.days : [];
    if (raw.length === 0) return fail("Choose at least one weekday.");
    if (raw.some((d) => !WEEKDAYS.includes(d))) return fail("Choose valid weekdays (Mon to Sun).");
    if (new Set(raw).size !== raw.length) return fail("Choose each weekday only once.");
    days = WEEKDAYS.filter((d) => raw.includes(d));
  } else if (scheduleType === "oneoff") {
    if (!input.date) return fail("Choose a date for the one-off ride.");
    if (!isValidDateISO(input.date)) return fail("Enter a valid date (YYYY-MM-DD).");
    if (input.date < input.today) return fail("The one-off date cannot be in the past.");
    date = input.date;
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(input.time ?? ""))) {
    return fail("Enter a time between 00:00 and 23:59 (HH:MM).");
  }

  const seatsTotal = input.seatsTotal;
  if (!Number.isInteger(seatsTotal) || seatsTotal < 1 || seatsTotal > 6) {
    return fail("Seats must be a whole number from 1 to 6.");
  }
  if (seatsTotal > vehicle.seats) {
    return fail(`This vehicle has only ${vehicle.seats} seats available.`);
  }

  const farePerSeat = input.farePerSeat;
  if (!Number.isInteger(farePerSeat) || farePerSeat < 50 || farePerSeat > 5000) {
    return fail("Fare per seat must be a whole number from PKR 50 to 5000.");
  }

  const pickupRadiusKm = input.pickupRadiusKm;
  if (!Number.isInteger(pickupRadiusKm) || pickupRadiusKm < 3 || pickupRadiusKm > 10) {
    return fail("Pickup radius must be a whole number from 3 to 10 km.");
  }

  const dropRadiusKm = input.dropRadiusKm;
  if (!Number.isInteger(dropRadiusKm) || dropRadiusKm < 3 || dropRadiusKm > 10) {
    return fail("Drop radius must be a whole number from 3 to 10 km.");
  }

  const womenOnly = input.womenOnly === true;
  const ac = input.ac === true;

  const next = structuredClone(state);
  const ride: Ride = {
    id: nextId("r", next.rides.map((r) => r.id)),
    driverId: input.driverId,
    vehicleId: vehicle.id,
    fromAreaId: input.fromAreaId,
    toAreaId: resolvedToAreaId,
    ...(category === "school" ? { category, schoolId, shift } : {}),
    scheduleType,
    days,
    date,
    time: input.time,
    seatsTotal,
    seatsAvailable: seatsTotal,
    farePerSeat,
    pickupRadiusKm,
    dropRadiusKm,
    womenOnly,
    ac,
    status: "active",
    createdAt: input.now ?? new Date().toISOString(),
  };
  next.rides.push(ride);
  return { ok: true, data: ride, state: next };
}

export function rideById(state: AppState, rideId: string): Ride | undefined {
  return state.rides.find((r) => r.id === rideId);
}

function idSuffix(id: string): number {
  const match = /-(\d+)$/.exec(id);
  return match ? Number(match[1]) : 0;
}

export function ridesForDriver(state: AppState, driverId: string): Ride[] {
  return state.rides
    .filter((r) => r.driverId === driverId)
    .sort((a, b) => {
      if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
      return idSuffix(b.id) - idSuffix(a.id);
    });
}

export function distanceKm(a: Area, b: Area): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function quoteFare(farePerSeat: number, seats: number): FareQuote {
  const fareSubtotal = farePerSeat * seats;
  const platformFee = Math.round(fareSubtotal / 10);
  return {
    fareSubtotal,
    platformFee,
    fareTotal: fareSubtotal + platformFee,
    driverEarning: fareSubtotal,
  };
}

const RADIUS_EPS = 1e-9;

export function radiusCheck(ride: Ride, pickupAreaId: string, dropAreaId: string): RadiusCheck {
  const pickup = getArea(pickupAreaId);
  const drop = ride.category === "school" ? getSchool(dropAreaId) ?? getArea(dropAreaId) : getArea(dropAreaId);
  const from = getArea(ride.fromAreaId);
  const to = ride.category === "school" && ride.schoolId ? getSchool(ride.schoolId) : getArea(ride.toAreaId);
  if (!pickup || !drop || !from || !to) {
    return {
      ok: false,
      pickupDistanceKm: Infinity,
      dropDistanceKm: Infinity,
      pickupOk: false,
      dropOk: false,
      message: "Choose a valid pickup and drop area.",
    };
  }

  const pickupDistanceKm = distanceKm(pickup, from);
  const dropDistanceKm = distanceKm(drop, to);
  const pickupOk = pickupDistanceKm <= ride.pickupRadiusKm + RADIUS_EPS;
  const dropOk = dropDistanceKm <= ride.dropRadiusKm + RADIUS_EPS;
  const ok = pickupOk && dropOk;
  const message = ok
    ? "Pickup and drop are within the radius."
    : !pickupOk && !dropOk
      ? "Pickup and drop are too far from the ride's route."
      : !pickupOk
        ? "Pickup is too far from the ride's from area."
        : "Drop is too far from the ride's to area.";

  return { ok, pickupDistanceKm, dropDistanceKm, pickupOk, dropOk, message };
}

export function searchRides(
  state: AppState,
  input: {
    date: string;
    fromAreaId: string;
    toAreaId: string;
    seats: number;
    acOnly?: boolean;
    womenOnly?: boolean;
    category?: RideCategory;
    schoolId?: string;
    shift?: Shift;
    today: string;
  },
): Ride[] {
  const { date, fromAreaId, toAreaId, seats, today } = input;
  const category: RideCategory = input.category ?? "carpool";
  if (!isValidDateISO(date) || date < today) return [];
  if (!Number.isInteger(seats) || seats < 1 || seats > 6) return [];

  if (category === "school") {
    const home = getArea(fromAreaId);
    const school = input.schoolId ? getSchool(input.schoolId) : undefined;
    if (!home || !school) return [];

    const acOnly = input.acOnly === true;
    return state.rides
      .filter((ride) => {
        if (ride.category !== "school") return false;
        if (ride.schoolId !== school.id) return false;
        if (input.shift && ride.shift !== input.shift && ride.shift !== "both") return false;
        if (ride.status !== "active") return false;
        if (ride.seatsAvailable < seats) return false;
        if (!matchesDate(ride, date)) return false;
        if (acOnly && !ride.ac) return false;
        if (!canPublishSchoolRides(state, ride.driverId)) return false;
        if (vehicleForDriver(state, ride.driverId)?.id !== ride.vehicleId) return false;
        const from = getArea(ride.fromAreaId);
        if (!from) return false;
        if (distanceKm(home, from) > ride.pickupRadiusKm + RADIUS_EPS) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.time !== b.time) return a.time < b.time ? -1 : 1;
        return idSuffix(a.id) - idSuffix(b.id);
      });
  }

  if (!getArea(fromAreaId) || !getArea(toAreaId) || fromAreaId === toAreaId) return [];

  const acOnly = input.acOnly === true;
  const womenOnly = input.womenOnly === true;

  return state.rides
    .filter((ride) => {
      if ((ride.category ?? "carpool") !== "carpool") return false;
      if (ride.fromAreaId !== fromAreaId || ride.toAreaId !== toAreaId) return false;
      if (ride.status !== "active") return false;
      if (ride.seatsAvailable < seats) return false;
      if (!matchesDate(ride, date)) return false;
      if (acOnly && !ride.ac) return false;
      if (womenOnly && !ride.womenOnly) return false;
      if (!canPublishRides(state, ride.driverId)) return false;
      if (vehicleForDriver(state, ride.driverId)?.id !== ride.vehicleId) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.time !== b.time) return a.time < b.time ? -1 : 1;
      return idSuffix(a.id) - idSuffix(b.id);
    });
}

export function bookRide(
  state: AppState,
  input: {
    rideId: string;
    passengerId: string;
    pickupAreaId: string;
    dropAreaId: string;
    seats: number;
    travelDate: string;
    paymentMethod: PaymentMethod;
    childName?: string;
    childGrade?: string;
    today: string;
    now?: string;
  },
): Result<Booking> {
  const passenger = userById(state, input.passengerId);
  if (!passenger || passenger.role !== "passenger") {
    return fail("Sign in as a passenger to book a seat.");
  }

  const ride = rideById(state, input.rideId);
  if (!ride) return fail("This ride was not found.");
  if (ride.status !== "active") return fail("This ride is full.");

  if (!isValidDateISO(input.travelDate)) return fail("Choose a valid travel date.");
  if (input.travelDate < input.today) return fail("Travel date cannot be in the past.");
  if (!matchesDate(ride, input.travelDate)) return fail("This ride does not run on that date.");

  const seats = input.seats;
  if (!Number.isInteger(seats) || seats < 1) return fail("Choose at least 1 seat.");
  if (seats > ride.seatsAvailable) {
    return fail(
      `Only ${ride.seatsAvailable} ${ride.seatsAvailable === 1 ? "seat is" : "seats are"} left on this ride.`,
    );
  }

  if (input.paymentMethod !== "online" && input.paymentMethod !== "cash") {
    return fail("Choose online payment or cash.");
  }

  let childName: string | undefined;
  let childGrade: string | undefined;
  if (ride.category === "school") {
    const trimmedName = String(input.childName ?? "").trim();
    if (trimmedName.length < 2 || trimmedName.length > 40) {
      return fail("Enter the child's name.");
    }
    const trimmedGrade = String(input.childGrade ?? "").trim();
    if (!trimmedGrade) {
      return fail("Enter the child's grade.");
    }
    childName = trimmedName;
    childGrade = trimmedGrade;
  }

  const validDrop =
    ride.category === "school"
      ? Boolean(getSchool(input.dropAreaId) ?? getArea(input.dropAreaId))
      : Boolean(getArea(input.dropAreaId));
  if (!getArea(input.pickupAreaId) || !validDrop) {
    return fail("Choose a valid pickup and drop area.");
  }
  const check = radiusCheck(ride, input.pickupAreaId, input.dropAreaId);
  if (!check.ok) return fail(check.message);

  const quote = quoteFare(ride.farePerSeat, seats);
  const next = structuredClone(state);
  const booking: Booking = {
    id: nextId("b", next.bookings.map((b) => b.id)),
    rideId: ride.id,
    driverId: ride.driverId,
    passengerId: passenger.id,
    travelDate: input.travelDate,
    pickupAreaId: input.pickupAreaId,
    dropAreaId: input.dropAreaId,
    seats,
    fareSubtotal: quote.fareSubtotal,
    platformFee: quote.platformFee,
    fareTotal: quote.fareTotal,
    driverEarning: quote.driverEarning,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === "online" ? "paid" : "pay_on_ride",
    status: "confirmed",
    refundAmount: 0,
    refundStatus: "none",
    createdAt: input.now ?? new Date().toISOString(),
    childName,
    childGrade,
  };
  next.bookings.push(booking);

  const nextRide = next.rides.find((r) => r.id === ride.id)!;
  nextRide.seatsAvailable = ride.seatsAvailable - seats;
  nextRide.status = nextRide.seatsAvailable === 0 ? "full" : "active";

  return { ok: true, data: booking, state: next };
}

export function cancelBooking(
  state: AppState,
  bookingId: string,
  byUserId: string,
  now?: string,
): Result<Booking> {
  void now;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return fail("Booking not found.");
  if (booking.passengerId !== byUserId) {
    return fail("Only the passenger who booked can cancel this booking.");
  }
  if (booking.status !== "confirmed") return fail("This booking is already cancelled.");

  const next = structuredClone(state);
  const nextBooking = next.bookings.find((b) => b.id === bookingId)!;
  nextBooking.status = "cancelled";
  if (nextBooking.paymentMethod === "online") {
    nextBooking.refundAmount = nextBooking.fareTotal;
    nextBooking.refundStatus = "refunded";
  } else {
    nextBooking.refundAmount = 0;
    nextBooking.refundStatus = "none";
  }

  const nextRide = next.rides.find((r) => r.id === nextBooking.rideId);
  if (nextRide) {
    nextRide.seatsAvailable = Math.min(
      nextRide.seatsTotal,
      nextRide.seatsAvailable + nextBooking.seats,
    );
    if (nextRide.status === "full" && nextRide.seatsAvailable > 0) nextRide.status = "active";
  }

  return { ok: true, data: nextBooking, state: next };
}

function sortBookingsNewest(bookings: Booking[]): Booking[] {
  return bookings.sort((a, b) => {
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
    return idSuffix(b.id) - idSuffix(a.id);
  });
}

export function bookingsForPassenger(state: AppState, passengerId: string): Booking[] {
  return sortBookingsNewest(state.bookings.filter((b) => b.passengerId === passengerId));
}

export function bookingsForDriver(state: AppState, driverId: string): Booking[] {
  return sortBookingsNewest(state.bookings.filter((b) => b.driverId === driverId));
}

export function driverEarnings(state: AppState, driverId: string): number {
  return state.bookings
    .filter((b) => b.driverId === driverId && b.status === "confirmed")
    .reduce((sum, b) => sum + b.driverEarning, 0);
}
