"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  STATE_VERSION,
  bookRide as bookRideRule,
  cancelBooking as cancelBookingRule,
  createSeedState,
  demoLogin,
  login,
  logout,
  publishRide as publishRideRule,
  registerDriver as registerDriverRule,
  todayISO,
  verifyDriver as verifyDriverRule,
  type AppState,
  type Booking,
  type DriverProfile,
  type PaymentMethod,
  type Result,
  type Ride,
  type Role,
  type ScheduleType,
  type User,
  type Vehicle,
  type Weekday,
} from "./sathchalo";

const STORAGE_KEY = "sathchalo:v1";

let current: AppState | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist(state: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode or quota); the demo keeps working in memory.
  }
}

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return (
    candidate.version === STATE_VERSION &&
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.drivers) &&
    Array.isArray(candidate.vehicles) &&
    Array.isArray(candidate.rides) &&
    Array.isArray(candidate.bookings)
  );
}

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isAppState(parsed)) return parsed;
    }
  } catch {
    // Fall through to a fresh seed.
  }
  const seed = createSeedState(todayISO());
  persist(seed);
  return seed;
}

function ensure(): AppState {
  if (!current) {
    current = load();
    emit();
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AppState | null {
  return current;
}

function getServerSnapshot(): AppState | null {
  return null;
}

export function useAppState(): { state: AppState | null; hydrated: boolean } {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    ensure();
  }, []);
  return { state, hydrated: state !== null };
}

function commit(next: AppState) {
  current = next;
  persist(next);
  emit();
}

function run<T>(fn: (state: AppState) => Result<T>): Result<T> {
  const res = fn(ensure());
  if (res.ok) commit(res.state);
  return res;
}

const nowISO = () => new Date().toISOString();

export const actions = {
  login(input: { role: Role; phone: string; name?: string; otp: string }): Result<User> {
    return run((state) => login(state, { ...input, now: nowISO() }));
  },
  demoLogin(role: Role): Result<User> {
    return run((state) => demoLogin(state, role));
  },
  registerDriver(input: {
    userId: string;
    cnic: string;
    licenseNo: string;
    vehicle: { make: string; model: string; color: string; plate: string; seats: number };
  }): Result<{ driver: DriverProfile; vehicle: Vehicle }> {
    return run((state) => registerDriverRule(state, { ...input, now: nowISO() }));
  },
  verifyDriver(userId: string): Result<{ driver: DriverProfile; vehicle: Vehicle }> {
    return run((state) => verifyDriverRule(state, userId, nowISO()));
  },
  publishRide(input: {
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
  }): Result<Ride> {
    return run((state) =>
      publishRideRule(state, { ...input, today: todayISO(), now: nowISO() }),
    );
  },
  bookRide(input: {
    rideId: string;
    passengerId: string;
    pickupAreaId: string;
    dropAreaId: string;
    seats: number;
    travelDate: string;
    paymentMethod: PaymentMethod;
    childName?: string;
    childGrade?: string;
  }): Result<Booking> {
    return run((state) => bookRideRule(state, { ...input, today: todayISO(), now: nowISO() }));
  },
  cancelBooking(bookingId: string, byUserId: string): Result<Booking> {
    return run((state) => cancelBookingRule(state, bookingId, byUserId, nowISO()));
  },
  logout() {
    commit(logout(ensure()));
  },
  resetDemo() {
    commit(createSeedState(todayISO()));
  },
};

export function currentState(): AppState {
  return ensure();
}
