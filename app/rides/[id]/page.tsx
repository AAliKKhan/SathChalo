"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { actions, useAppState } from "@/lib/store";
import {
  describeSchedule,
  driverForUser,
  quoteFare,
  radiusCheck,
  todayISO,
  userById,
  vehicleForDriver,
  type Booking,
  type PaymentMethod,
} from "@/lib/sathchalo";
import { AREAS, getArea } from "@/lib/areas";
import { formatDate, formatPkr } from "@/lib/format";
import { RouteMap } from "@/components/RouteMap";
import { PageLoading } from "@/components/RoleGate";
import {
  ArrowRightIcon,
  CalendarIcon,
  CarIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  ShieldIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/icons";

export default function RideDetailPage() {
  const params = useParams();
  const rideId =
    typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";
  const { state } = useAppState();

  const [travelDate, setTravelDate] = useState(() => todayISO());
  const [pickupChoice, setPickupChoice] = useState("");
  const [dropChoice, setDropChoice] = useState("");
  const [seats, setSeats] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [childName, setChildName] = useState("");
  const [childGrade, setChildGrade] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Booking | null>(null);

  if (!state) {
    return (
      <div className="page">
        <div className="container">
          <PageLoading />
        </div>
      </div>
    );
  }

  const ride = state.rides.find((r) => r.id === rideId);

  if (!ride) {
    return (
      <div className="page">
        <div className="container container-narrow">
          <div className="empty">
            <div className="empty-icon">
              <CarIcon />
            </div>
            <h1 className="empty-title">Ride not found</h1>
            <p className="empty-text">
              This ride may have been removed or the link is wrong. Search again for a ride that
              fits your trip.
            </p>
            <Link href="/search" className="btn btn-primary">
              Find a ride
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const today = todayISO();
  const from = getArea(ride.fromAreaId);
  const to = getArea(ride.toAreaId);
  const fromName = from?.name ?? ride.fromAreaId;
  const toName = to?.name ?? ride.toAreaId;
  const driver = userById(state, ride.driverId);
  const profile = driverForUser(state, ride.driverId);
  const vehicle = vehicleForDriver(state, ride.driverId);

  const session = state.session;
  const user = session ? userById(state, session.userId) : undefined;
  const isPassenger = user?.role === "passenger";

  const pickupAreaId = pickupChoice || ride.fromAreaId;
  const dropAreaId = dropChoice || ride.toAreaId;
  const maxSeats = Math.max(1, ride.seatsAvailable);
  const seatCount = Math.min(Math.max(1, Number(seats) || 1), maxSeats);

  const check = radiusCheck(ride, pickupAreaId, dropAreaId);
  const quote = quoteFare(ride.farePerSeat, seatCount);
  const pickupArea = getArea(pickupAreaId);
  const dropArea = getArea(dropAreaId);

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!ride || !user) return;
    setError(null);
    const res = actions.bookRide({
      rideId: ride.id,
      passengerId: user.id,
      pickupAreaId,
      dropAreaId,
      seats: seatCount,
      travelDate,
      paymentMethod,
      childName: ride.category === "school" ? childName : undefined,
      childGrade: ride.category === "school" ? childGrade : undefined,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setReceipt(res.data);
  }

  const driverName = driver?.name ?? "Driver";
  const initials = driverName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Ride details
            </span>
            <h1 className="page-title mt-2">
              {fromName} → {toName}
            </h1>
            <p className="page-lead">
              {describeSchedule(ride)} at {ride.time}. Pickup within {ride.pickupRadiusKm} km of{" "}
              {fromName}; drop within {ride.dropRadiusKm} km of {toName}.
            </p>
          </div>
          <Link href="/search" className="btn btn-ghost">
            Back to search
          </Link>
        </div>

        <div className="detail-grid">
          <div className="stack-lg">
            <section className="card card-pad stack">
              <div className="ride-head">
                <div className="route-line">
                  <strong className="town">{fromName}</strong>
                  <span className="route-arrow">
                    <ArrowRightIcon />
                  </span>
                  <strong className="town">{toName}</strong>
                </div>
                <div className="row row-wrap">
                  {ride.status === "full" ? (
                    <span className="badge badge-amber">Full</span>
                  ) : (
                    <span className="badge badge-green">Active</span>
                  )}
                  {ride.womenOnly ? <span className="badge badge-teal">Women only</span> : null}
                  {ride.ac ? <span className="badge badge-slate">AC</span> : null}
                </div>
              </div>
              <div className="ride-meta">
                <span className="ride-meta-item">
                  <CalendarIcon /> {describeSchedule(ride)}
                </span>
                <span className="ride-meta-item">
                  <ClockIcon /> {ride.time}
                </span>
                <span className="ride-meta-item">
                  <UsersIcon /> {ride.seatsAvailable} of {ride.seatsTotal} seats left
                </span>
                <span className="ride-meta-item">
                  <WalletIcon /> {formatPkr(ride.farePerSeat)} per seat
                </span>
                <span className="ride-meta-item">
                  <MapPinIcon /> Pickup {ride.pickupRadiusKm} km · Drop {ride.dropRadiusKm} km
                </span>
              </div>
              <hr className="divider" />
              <p className="muted small">
                Fare per seat is {formatPkr(ride.farePerSeat)}; passengers pay a 10% platform fee on
                top. Pickup must be within {ride.pickupRadiusKm} km of {fromName} and drop within{" "}
                {ride.dropRadiusKm} km of {toName}.
              </p>
            </section>

            <section className="card map-card">
              <div className="row-between row-wrap">
                <div>
                  <h2 className="card-title">Route and radius map</h2>
                  <p className="muted small">
                    Distances are as-the-crow-flies between town centres in km.
                  </p>
                </div>
                <span className="badge badge-green">
                  <ShieldIcon /> Insured ride
                </span>
              </div>
              <div className="mt-4">
                <RouteMap ride={ride} pickupAreaId={pickupAreaId} dropAreaId={dropAreaId} />
              </div>
              <div className="map-legend">
                <span className="legend-item">
                  <span className="legend-line" style={{ background: "var(--brand)" }} />
                  Route
                </span>
                <span className="legend-item">
                  <span
                    className="legend-zone"
                    style={{
                      background: "rgba(5,150,105,0.12)",
                      border: "1.5px dashed var(--brand)",
                    }}
                  />
                  Pickup radius ({ride.pickupRadiusKm} km)
                </span>
                <span className="legend-item">
                  <span
                    className="legend-zone"
                    style={{
                      background: "rgba(13,148,136,0.12)",
                      border: "1.5px dashed var(--teal)",
                    }}
                  />
                  Drop radius ({ride.dropRadiusKm} km)
                </span>
                <span className="legend-item">
                  <span className="legend-dot" style={{ background: "#f59e0b" }} />
                  Pickup town
                </span>
                <span className="legend-item">
                  <span className="legend-dot" style={{ background: "#2563eb" }} />
                  Drop town
                </span>
              </div>
            </section>

            <section className="card card-pad stack">
              <div className="row-between row-wrap">
                <h2 className="card-title">Driver and vehicle</h2>
                <span className="badge badge-green">
                  <ShieldIcon /> Verified driver
                </span>
              </div>
              <div className="identity-line">
                <span className="avatar avatar-lg">{initials}</span>
                <div>
                  <div className="row row-wrap">
                    <strong style={{ fontSize: "1.05rem", fontWeight: 800 }}>{driverName}</strong>
                    {profile?.status === "verified" ? (
                      <span className="badge badge-green">
                        <ShieldIcon /> Verified
                      </span>
                    ) : null}
                    <span className="badge badge-teal">
                      <ShieldIcon /> Insured rides
                    </span>
                  </div>
                  <p className="muted small mt-2">
                    {vehicle
                      ? `${vehicle.make} ${vehicle.model} · ${vehicle.color} · ${vehicle.plate} · ${vehicle.seats} seats`
                      : "Vehicle details unavailable"}
                  </p>
                </div>
              </div>
              <hr className="divider" />
              <p className="hint">
                <CheckIcon
                  style={{ width: 13, height: 13, display: "inline", verticalAlign: "-2px" }}
                />{" "}
                Demo trust layer: driver verification, the insured-rides badge (mock accident cover
                up to PKR 500,000) and payments are simulated for this hackathon demo.
              </p>
            </section>
          </div>

          <aside className="detail-aside">
            {receipt ? (
              <div className="card card-pad stack">
                <span className="badge badge-green">
                  <CheckIcon /> Booking confirmed
                </span>
                <h2 className="card-title">You have a seat!</h2>
                <div className="receipt">
                  <div className="receipt-row">
                    <span>Booking id</span>
                    <strong>{receipt.id}</strong>
                  </div>
                  <div className="receipt-row">
                    <span>Route</span>
                    <strong>
                      {fromName} → {toName}
                    </strong>
                  </div>
                  <div className="receipt-row">
                    <span>Travel date</span>
                    <strong>{formatDate(receipt.travelDate)}</strong>
                  </div>
                  <div className="receipt-row">
                    <span>Pickup / drop</span>
                    <strong>
                      {getArea(receipt.pickupAreaId)?.name ?? receipt.pickupAreaId} →{" "}
                      {getArea(receipt.dropAreaId)?.name ?? receipt.dropAreaId}
                    </strong>
                  </div>
                  <div className="receipt-row">
                    <span>Seats</span>
                    <strong>{receipt.seats}</strong>
                  </div>
                  <div className="receipt-row">
                    <span>Payment</span>
                    <strong>
                      {receipt.paymentMethod === "online" ? "Online (demo)" : "Cash on ride"} ·{" "}
                      {receipt.paymentStatus === "paid" ? "Paid (mock)" : "Pay on ride"}
                    </strong>
                  </div>
                  <div className="receipt-row">
                    <span>Fare subtotal</span>
                    <span>{formatPkr(receipt.fareSubtotal)}</span>
                  </div>
                  <div className="receipt-row">
                    <span>Platform fee (10%)</span>
                    <span>{formatPkr(receipt.platformFee)}</span>
                  </div>
                  <div className="receipt-row total">
                    <span>Total</span>
                    <span>{formatPkr(receipt.fareTotal)}</span>
                  </div>
                </div>
                <p className="hint">
                  Demo only: the online payment, refund and insurance cover are mocked. Passengers
                  see this booking under "My bookings".
                </p>
                <div className="row row-wrap">
                  <Link href="/bookings" className="btn btn-primary">
                    My bookings
                  </Link>
                  <Link href="/search" className="btn btn-ghost">
                    Find another ride
                  </Link>
                </div>
              </div>
            ) : ride.seatsAvailable === 0 || ride.status === "full" ? (
              <div className="card card-pad stack">
                <span className="badge badge-amber">Full</span>
                <h2 className="card-title">This ride is full</h2>
                <p className="muted">
                  All {ride.seatsTotal} seats are booked. If a passenger cancels, the seats come
                  back and the ride appears in search again.
                </p>
                <Link href="/search" className="btn btn-primary">
                  Find another ride
                </Link>
              </div>
            ) : isPassenger && user ? (
              <form className="card card-pad stack" onSubmit={handleBook} noValidate>
                <div>
                  <h2 className="card-title">Book your seat</h2>
                  <p className="muted small">
                    {ride.seatsAvailable} of {ride.seatsTotal} seats left · pay online (demo) or
                    cash on the ride.
                  </p>
                </div>

                <div className="field">
                  <label className="label" htmlFor="book-date">
                    Travel date
                  </label>
                  <input
                    id="book-date"
                    className="input"
                    type="date"
                    min={today}
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                  />
                  <span className="hint">{describeSchedule(ride)}. Today or later.</span>
                </div>

                <div className="field">
                  <label className="label" htmlFor="book-pickup">
                    Pickup town (home)
                  </label>
                  <select
                    id="book-pickup"
                    className="select"
                    value={pickupAreaId}
                    onChange={(e) => setPickupChoice(e.target.value)}
                  >
                    {AREAS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <span className="hint">
                    Must be within {ride.pickupRadiusKm} km of {fromName}.
                  </span>
                </div>

                <div className="field">
                  <label className="label" htmlFor="book-drop">
                    Drop town (destination)
                  </label>
                  <select
                    id="book-drop"
                    className="select"
                    value={dropAreaId}
                    onChange={(e) => setDropChoice(e.target.value)}
                  >
                    {AREAS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <span className="hint">
                    Must be within {ride.dropRadiusKm} km of {toName}.
                  </span>
                </div>

                <div className="field">
                  <label className="label" htmlFor="book-seats">
                    Seats
                  </label>
                  <select
                    id="book-seats"
                    className="select"
                    value={String(seatCount)}
                    onChange={(e) => setSeats(e.target.value)}
                  >
                    {Array.from({ length: maxSeats }, (_, i) => String(i + 1)).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === "1" ? "seat" : "seats"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <span className="label">Payment method</span>
                  <div className="pay-options">
                    <label className={`pay-option${paymentMethod === "online" ? " active" : ""}`}>
                      <input
                        type="radio"
                        name="payment"
                        value="online"
                        checked={paymentMethod === "online"}
                        onChange={() => setPaymentMethod("online")}
                      />
                      <div>
                        <strong>Pay online (demo)</strong>
                        <span>Mock payment, confirmed instantly, full refund on cancel.</span>
                      </div>
                    </label>
                    <label className={`pay-option${paymentMethod === "cash" ? " active" : ""}`}>
                      <input
                        type="radio"
                        name="payment"
                        value="cash"
                        checked={paymentMethod === "cash"}
                        onChange={() => setPaymentMethod("cash")}
                      />
                      <div>
                        <strong>Pay cash on the ride</strong>
                        <span>Pay the driver directly. No online payment, no refund.</span>
                      </div>
                    </label>
                  </div>
                </div>

                {ride.category === "school" && (
                  <div className="card card-pad" style={{ background: "var(--teal-light)" }}>
                    <h3 className="card-title">School ride details</h3>
                    <div className="field">
                      <label className="label" htmlFor="child-name">
                        Child's name
                      </label>
                      <input
                        id="child-name"
                        className="input"
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        placeholder="e.g. Ayaan Khan"
                      />
                    </div>
                    <div className="field">
                      <label className="label" htmlFor="child-grade">
                        Grade / Class
                      </label>
                      <input
                        id="child-grade"
                        className="input"
                        value={childGrade}
                        onChange={(e) => setChildGrade(e.target.value)}
                        placeholder="e.g. Grade 4"
                      />
                    </div>
                  </div>
                )}

                <div className="stack" style={{ gap: 6 }}>
                  <span className="label">Radius check</span>
                  <div className={`check-line ${check.pickupOk ? "ok" : "bad"}`}>
                    {check.pickupOk ? <CheckIcon /> : <MapPinIcon />}
                    <span>
                      Pickup {pickupArea?.name ?? "?"}:{" "}
                      {Number.isFinite(check.pickupDistanceKm)
                        ? `${check.pickupDistanceKm.toFixed(1)} km`
                        : "unknown"}{" "}
                      from {fromName} (max {ride.pickupRadiusKm} km)
                    </span>
                  </div>
                  <div className={`check-line ${check.dropOk ? "ok" : "bad"}`}>
                    {check.dropOk ? <CheckIcon /> : <MapPinIcon />}
                    <span>
                      Drop {dropArea?.name ?? "?"}:{" "}
                      {Number.isFinite(check.dropDistanceKm)
                        ? `${check.dropDistanceKm.toFixed(1)} km`
                        : "unknown"}{" "}
                      from {toName} (max {ride.dropRadiusKm} km)
                    </span>
                  </div>
                  {!check.ok ? <p className="hint">{check.message}</p> : null}
                </div>

                <div className="receipt">
                  <div className="receipt-row">
                    <span>
                      {formatPkr(ride.farePerSeat)} × {seatCount}{" "}
                      {seatCount === 1 ? "seat" : "seats"}
                    </span>
                    <span>{formatPkr(quote.fareSubtotal)}</span>
                  </div>
                  <div className="receipt-row">
                    <span>Platform fee (10%)</span>
                    <span>{formatPkr(quote.platformFee)}</span>
                  </div>
                  <div className="receipt-row total">
                    <span>Total you pay</span>
                    <span>{formatPkr(quote.fareTotal)}</span>
                  </div>
                </div>

                {error ? (
                  <div className="alert alert-error" role="alert">
                    {error}
                  </div>
                ) : null}

                <button type="submit" className="btn btn-primary btn-lg">
                  Confirm booking · {formatPkr(quote.fareTotal)}
                  <ArrowRightIcon />
                </button>
                <p className="hint">
                  Demo only: payments, refunds and the PKR 500,000 mock accident cover are
                  simulated. No real money moves.
                </p>
              </form>
            ) : (
              <div className="card card-pad stack">
                <span className="badge badge-green">
                  <ShieldIcon /> Passenger booking
                </span>
                <h2 className="card-title">
                  {session?.role === "driver"
                    ? "Sign in as a passenger to book"
                    : "Sign in to book a seat"}
                </h2>
                <p className="muted">
                  {session?.role === "driver"
                    ? "You are signed in with a driver account. Driver and passenger accounts are separate in this demo — sign in with a passenger account to book."
                    : "Use your passenger account (or the Sara Khan demo account) to check your pickup/drop radius, see the fare with platform fee and confirm a seat."}
                </p>
                <div className="row row-wrap">
                  <Link href="/login" className="btn btn-primary">
                    Sign in as passenger
                    <ArrowRightIcon />
                  </Link>
                  <Link href="/search" className="btn btn-ghost">
                    Keep browsing
                  </Link>
                </div>
                <p className="hint">
                  Fare per seat {formatPkr(ride.farePerSeat)} + 10% platform fee. Demo payment:
                  online is mocked, cash is paid on the ride.
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
