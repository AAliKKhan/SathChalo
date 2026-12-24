"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { actions } from "@/lib/store";
import { AREAS } from "@/lib/areas";
import {
  WEEKDAYS,
  canPublishRides,
  driverForUser,
  todayISO,
  vehicleForDriver,
  type ScheduleType,
  type Weekday,
} from "@/lib/sathchalo";
import { PageLoading, useRequireRole } from "@/components/RoleGate";
import {
  ArrowRightIcon,
  CarIcon,
  ClockIcon,
  MapPinIcon,
  ShieldIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/icons";

const SCHEDULE_OPTIONS: { value: ScheduleType; label: string; hint: string }[] = [
  { value: "daily", label: "Daily", hint: "Runs every day" },
  { value: "weekdays", label: "Chosen weekdays", hint: "Pick the days it runs" },
  { value: "oneoff", label: "One-off date", hint: "A single day, today or later" },
];

export default function PublishRidePage() {
  const { state, user } = useRequireRole("driver");
  const router = useRouter();

  const [fromAreaId, setFromAreaId] = useState("gulshan-e-iqbal");
  const [toAreaId, setToAreaId] = useState("");
  const [scheduleType, setScheduleType] = useState<ScheduleType>("daily");
  const [days, setDays] = useState<Weekday[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("08:00");
  const [seatsTotal, setSeatsTotal] = useState("2");
  const [farePerSeat, setFarePerSeat] = useState("200");
  const [pickupRadiusKm, setPickupRadiusKm] = useState("5");
  const [dropRadiusKm, setDropRadiusKm] = useState("5");
  const [womenOnly, setWomenOnly] = useState(false);
  const [ac, setAc] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!state || !user) {
    return (
      <div className="page">
        <div className="container">
          <PageLoading />
        </div>
      </div>
    );
  }

  const profile = driverForUser(state, user.id);
  const vehicle = vehicleForDriver(state, user.id);
  const eligible = canPublishRides(state, user.id);
  const today = todayISO();

  function toggleDay(day: Weekday) {
    setDays((current) =>
      current.includes(day) ? current.filter((d) => d !== day) : [...current, day],
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    const res = actions.publishRide({
      driverId: user.id,
      fromAreaId,
      toAreaId,
      scheduleType,
      days: scheduleType === "weekdays" ? days : undefined,
      date: scheduleType === "oneoff" ? date : undefined,
      time,
      seatsTotal: Number(seatsTotal),
      farePerSeat: Number(farePerSeat),
      pickupRadiusKm: Number(pickupRadiusKm),
      dropRadiusKm: Number(dropRadiusKm),
      womenOnly,
      ac,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.push("/driver/dashboard");
  }

  if (!eligible) {
    return (
      <div className="page">
        <div className="container container-narrow">
          <div className="page-head">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Publish a ride
              </span>
              <h1 className="page-title mt-2">Verify before you publish</h1>
              <p className="page-lead">
                Only verified drivers with a verified vehicle can offer seats. It takes one demo
                check.
              </p>
            </div>
          </div>
          <div className="card card-pad stack">
            {profile ? (
              <div className="row-between row-wrap">
                <span className="badge badge-amber">Pending verification</span>
                <span className="badge badge-slate">{profile.cnicMasked}</span>
              </div>
            ) : (
              <span className="badge badge-amber">Registration needed</span>
            )}
            <p className="muted">
              {profile
                ? "Your profile and vehicle are saved. Run the demo check to get verified, then come back to publish."
                : "Register your CNIC, license and car first. After the demo verification you can publish rides."}
            </p>
            <div className="row row-wrap">
              {profile ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => user && actions.verifyDriver(user.id)}
                >
                  Complete demo verification
                  <ShieldIcon />
                </button>
              ) : null}
              <Link href="/driver/register" className="btn btn-ghost">
                Go to registration
              </Link>
              <Link href="/driver/dashboard" className="btn btn-ghost">
                Dashboard
              </Link>
            </div>
            <p className="hint">
              Demo only: verification and insurance are simulated for the hackathon demo.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container container-narrow">
        <div className="page-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Publish a ride
            </span>
            <h1 className="page-title mt-2">Offer your empty seats</h1>
            <p className="page-lead">
              Set your route, schedule, seats, fare and how far you will go for pickup and drop. It
              appears to passengers right away.
            </p>
          </div>
        </div>

        <form className="stack-lg" onSubmit={handleSubmit} noValidate>
          <section className="card card-pad stack">
            <div className="row" style={{ gap: 10 }}>
              <span className="feature-icon" style={{ marginBottom: 0 }}>
                <MapPinIcon />
              </span>
              <div>
                <h2 className="card-title">Route</h2>
                <p className="muted small">
                  Pick your pickup town and where the ride ends. They must be different.
                </p>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="from-area">
                  From area
                </label>
                <select
                  id="from-area"
                  className="select"
                  value={fromAreaId}
                  onChange={(e) => setFromAreaId(e.target.value)}
                >
                  <option value="">Select pickup town</option>
                  {AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <span className="hint">Where you start and where passengers gather for pickup.</span>
              </div>
              <div className="field">
                <label className="label" htmlFor="to-area">
                  To area
                </label>
                <select
                  id="to-area"
                  className="select"
                  value={toAreaId}
                  onChange={(e) => setToAreaId(e.target.value)}
                >
                  <option value="">Select destination town</option>
                  {AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <span className="hint">Where the ride ends and passengers are dropped.</span>
              </div>
            </div>
          </section>

          <section className="card card-pad stack">
            <div className="row" style={{ gap: 10 }}>
              <span className="feature-icon" style={{ marginBottom: 0 }}>
                <ClockIcon />
              </span>
              <div>
                <h2 className="card-title">Schedule</h2>
                <p className="muted small">Daily, chosen weekdays, or a one-off date.</p>
              </div>
            </div>

            <div className="segmented" role="group" aria-label="Schedule type">
              {SCHEDULE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={scheduleType === opt.value ? "seg-btn active" : "seg-btn"}
                  aria-pressed={scheduleType === opt.value}
                  onClick={() => setScheduleType(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="hint">
              {SCHEDULE_OPTIONS.find((o) => o.value === scheduleType)?.hint}
            </p>

            {scheduleType === "weekdays" ? (
              <div className="field">
                <span className="label">Days it runs</span>
                <div className="chip-row" role="group" aria-label="Weekdays">
                  {WEEKDAYS.map((day) => {
                    const active = days.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        className={active ? "chip chip-ok" : "chip"}
                        style={{ cursor: "pointer", fontFamily: "inherit" }}
                        aria-pressed={active}
                        onClick={() => toggleDay(day)}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                <span className="hint">Pick at least one weekday. Order does not matter.</span>
              </div>
            ) : null}

            {scheduleType === "oneoff" ? (
              <div className="field" style={{ maxWidth: 260 }}>
                <label className="label" htmlFor="ride-date">
                  Ride date
                </label>
                <input
                  id="ride-date"
                  className="input"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                <span className="hint">Today or later. Past dates are refused.</span>
              </div>
            ) : null}

            <div className="field" style={{ maxWidth: 260 }}>
              <label className="label" htmlFor="ride-time">
                Departure time
              </label>
              <input
                id="ride-time"
                className="input"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <span className="hint">24-hour time between 00:00 and 23:59.</span>
            </div>
          </section>

          <section className="card card-pad stack">
            <div className="row" style={{ gap: 10 }}>
              <span className="feature-icon" style={{ marginBottom: 0 }}>
                <UsersIcon />
              </span>
              <div>
                <h2 className="card-title">Seats and fare</h2>
                <p className="muted small">
                  Your {vehicle?.make} {vehicle?.model} has {vehicle?.seats} seats.
                </p>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="seats-total">
                  Seats to offer
                </label>
                <select
                  id="seats-total"
                  className="select"
                  value={seatsTotal}
                  onChange={(e) => setSeatsTotal(e.target.value)}
                >
                  {Array.from({ length: vehicle?.seats ?? 1 }, (_, i) => String(i + 1)).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === "1" ? "seat" : "seats"}
                    </option>
                  ))}
                </select>
                <span className="hint">1 to {vehicle?.seats ?? 1}, never more than your car.</span>
              </div>
              <div className="field">
                <label className="label" htmlFor="fare">
                  Fare per seat (PKR)
                </label>
                <input
                  id="fare"
                  className="input"
                  type="number"
                  inputMode="numeric"
                  min={50}
                  max={5000}
                  step={1}
                  value={farePerSeat}
                  onChange={(e) => setFarePerSeat(e.target.value)}
                />
                <span className="hint">
                  <WalletIcon
                    style={{ width: 12, height: 12, display: "inline", verticalAlign: "-2px" }}
                  />{" "}
                  Whole rupees from PKR 50 to 5000. A 10% platform fee is added for passengers.
                </span>
              </div>
            </div>
          </section>

          <section className="card card-pad stack">
            <div className="row" style={{ gap: 10 }}>
              <span className="feature-icon" style={{ marginBottom: 0 }}>
                <CarIcon />
              </span>
              <div>
                <h2 className="card-title">Pickup, drop and preferences</h2>
                <p className="muted small">
                  How far from your route you will go to pick up and drop off.
                </p>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="pickup-radius">
                  Pickup radius (km)
                </label>
                <input
                  id="pickup-radius"
                  className="input"
                  type="number"
                  inputMode="numeric"
                  min={3}
                  max={10}
                  step={1}
                  value={pickupRadiusKm}
                  onChange={(e) => setPickupRadiusKm(e.target.value)}
                />
                <span className="hint">
                  Passengers can be picked up at any town within 3 to 10 km of your from area (
                  {fromAreaId ? AREAS.find((a) => a.id === fromAreaId)?.name : "from town"}).
                </span>
              </div>
              <div className="field">
                <label className="label" htmlFor="drop-radius">
                  Drop radius (km)
                </label>
                <input
                  id="drop-radius"
                  className="input"
                  type="number"
                  inputMode="numeric"
                  min={3}
                  max={10}
                  step={1}
                  value={dropRadiusKm}
                  onChange={(e) => setDropRadiusKm(e.target.value)}
                />
                <span className="hint">
                  Passengers can be dropped at any town within 3 to 10 km of your to area (
                  {toAreaId ? AREAS.find((a) => a.id === toAreaId)?.name : "destination town"}).
                </span>
              </div>
            </div>
            <div className="form-grid">
              <label className="check-card">
                <input
                  type="checkbox"
                  checked={womenOnly}
                  onChange={(e) => setWomenOnly(e.target.checked)}
                />
                <div>
                  <strong>Women only</strong>
                  <span>Only women passengers see and book this ride.</span>
                </div>
              </label>
              <label className="check-card">
                <input type="checkbox" checked={ac} onChange={(e) => setAc(e.target.checked)} />
                <div>
                  <strong>Air-conditioned</strong>
                  <span>Let passengers know the AC will be on.</span>
                </div>
              </label>
            </div>
          </section>

          {error ? (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="row-between row-wrap">
            <Link href="/driver/dashboard" className="btn btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary btn-lg">
              Publish ride
              <ArrowRightIcon />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
