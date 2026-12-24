export const STATE_VERSION = 1;
export const DEMO_OTP = "1234";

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

const notBuilt = (): never => {
  throw new Error("Not built yet");
};

export function emptyState(): AppState {
  return notBuilt();
}

export function createSeedState(today: string): AppState {
  void today;
  return notBuilt();
}

export function isOtpValid(code: string): boolean {
  void code;
  return notBuilt();
}

export function normalizePhone(input: string): string | null {
  void input;
  return notBuilt();
}

export function login(
  state: AppState,
  input: { role: Role; phone: string; name?: string; otp: string; now?: string },
): Result<User> {
  void state;
  void input;
  return notBuilt();
}

export function logout(state: AppState): AppState {
  void state;
  return notBuilt();
}

export function demoLogin(state: AppState, role: Role): Result<User> {
  void state;
  void role;
  return notBuilt();
}

export function userById(state: AppState, userId: string): User | undefined {
  void state;
  void userId;
  return notBuilt();
}
