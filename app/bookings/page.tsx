"use client";

import { useState } from "react";
import Link from "next/link";
import { actions } from "@/lib/store";
import {
  bookingsForPassenger,
  describeSchedule,
  rideById,
} from "@/lib/sathchalo";
import { getArea } from "@/lib/areas";
import { formatDate, formatPkr } from "@/lib/format";
import { PageLoading, useRequireRole } from "@/components/RoleGate";
import { ArrowRightIcon, CalendarIcon, SearchIcon } from "@/components/icons";

export default function BookingsPage() {
  const { state, user } = useRequireRole("passenger");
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

  const bookings = bookingsForPassenger(state, user.id);

  function handleCancel(bookingId: string) {
    if (!user) return;
    setError(null);
    const res = actions.cancelBooking(bookingId, user.id);
    if (!res.ok) setError(res.error);
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              My bookings
            </span>
            <h1 className="page-title mt-2">Your booked seats</h1>
            <p className="page-lead">
              {bookings.length} {bookings.length === 1 ? "booking" : "bookings"} for {user.name}.
              Cancel a confirmed booking to free the seats — online payments (demo) are refunded in
              full, cash bookings are not.
            </p>
          </div>
          <Link href="/search" className="btn btn-primary">
            <SearchIcon />
            Find a ride
          </Link>
        </div>

        {error ? (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
            {error}
          </div>
        ) : null}

        {bookings.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <CalendarIcon />
            </div>
            <h2 className="empty-title">No bookings yet</h2>
            <p className="empty-text">
              Search a route and date, check your pickup and drop radius, and book a seat with
              online (demo) or cash payment.
            </p>
            <Link href="/search" className="btn btn-primary">
              Find a ride
            </Link>
          </div>
        ) : (
          <div className="stack-lg">
            {bookings.map((booking) => {
              const ride = rideById(state, booking.rideId);
              const fromName = getArea(ride?.fromAreaId ?? "")?.name ?? "Route";
              const toName = getArea(ride?.toAreaId ?? "")?.name ?? "";
              const pickupName = getArea(booking.pickupAreaId)?.name ?? booking.pickupAreaId;
              const dropName = getArea(booking.dropAreaId)?.name ?? booking.dropAreaId;
              const cancelled = booking.status === "cancelled";
              const totalLabel = cancelled
                ? booking.refundStatus === "refunded"
                  ? "Refunded"
                  : "Cancelled · nothing charged"
                : booking.paymentStatus === "paid"
                  ? "Paid"
                  : "Due on ride";
              const totalAmount = cancelled
                ? booking.refundStatus === "refunded"
                  ? booking.refundAmount
                  : 0
                : booking.fareTotal;

              return (
                <article key={booking.id} className="card booking-card">
                  <div className="booking-card-head">
                    <div>
                      <div className="route-line">
                        <strong className="town">{fromName}</strong>
                        <span className="route-arrow">
                          <ArrowRightIcon />
                        </span>
                        <strong className="town">{toName}</strong>
                      </div>
                      <p className="muted small mt-2">
                        Booking {booking.id} · {formatDate(booking.travelDate)}
                        {ride ? ` · ${describeSchedule(ride)} at ${ride.time}` : ""}
                      </p>
                    </div>
                    <div className="row row-wrap">
                      <span className={`badge ${cancelled ? "badge-slate" : "badge-green"}`}>
                        {cancelled ? "Cancelled" : "Confirmed"}
                      </span>
                      <span
                        className={`badge ${
                          booking.paymentStatus === "paid" ? "badge-teal" : "badge-amber"
                        }`}
                      >
                        {booking.paymentMethod === "online" ? "Online (demo)" : "Cash"} ·{" "}
                        {booking.paymentStatus === "paid" ? "Paid" : "Pay on ride"}
                      </span>
                    </div>
                  </div>

                  <div className="booking-body">
                    <div className="booking-grid">
                      <div>
                        <span className="booking-cell-label">Travel date</span>
                        <span className="booking-cell-value">{formatDate(booking.travelDate)}</span>
                      </div>
                      <div>
                        <span className="booking-cell-label">Pickup town</span>
                        <span className="booking-cell-value">{pickupName}</span>
                      </div>
                      <div>
                        <span className="booking-cell-label">Drop town</span>
                        <span className="booking-cell-value">{dropName}</span>
                      </div>
                      <div>
                        <span className="booking-cell-label">Seats</span>
                        <span className="booking-cell-value">{booking.seats}</span>
                      </div>
                      <div>
                        <span className="booking-cell-label">Fare per seat</span>
                        <span className="booking-cell-value">
                          {formatPkr(ride?.farePerSeat ?? booking.fareSubtotal / booking.seats)}
                        </span>
                      </div>
                      <div>
                        <span className="booking-cell-label">Payment</span>
                        <span className="booking-cell-value">
                          {booking.paymentMethod === "online"
                            ? "Pay online (demo)"
                            : "Pay cash on the ride"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="receipt">
                        <div className="receipt-row">
                          <span>
                            Fare × {booking.seats} {booking.seats === 1 ? "seat" : "seats"}
                          </span>
                          <span>{formatPkr(booking.fareSubtotal)}</span>
                        </div>
                        <div className="receipt-row">
                          <span>Platform fee (10%)</span>
                          <span>{formatPkr(booking.platformFee)}</span>
                        </div>
                        <div className="receipt-row total">
                          <span>{totalLabel}</span>
                          <span>{formatPkr(totalAmount)}</span>
                        </div>
                      </div>

                      {cancelled ? (
                        <div className="refund-note">
                          {booking.refundStatus === "refunded"
                            ? `Refunded ${formatPkr(booking.refundAmount)} (demo full refund of the paid total).`
                            : "No refund — cash bookings are paid on the ride, nothing was charged online."}
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ marginTop: 12 }}
                          onClick={() => handleCancel(booking.id)}
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="hint mt-6">
          Demo only: online payment and refunds are mocked, cash is paid directly to the driver, and
          every confirmed ride includes mock accident cover up to PKR 500,000. No real money moves.
        </p>
      </div>
    </div>
  );
}
