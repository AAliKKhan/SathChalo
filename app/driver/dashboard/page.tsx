"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { actions } from "@/lib/store";
import {
  bookingsForDriver,
  driverEarnings,
  driverForUser,
  rideById,
  ridesForDriver,
  userById,
  vehicleForDriver,
} from "@/lib/sathchalo";
import { getArea } from "@/lib/areas";
import { formatDate, formatPkr } from "@/lib/format";
import { PageLoading, useRequireRole } from "@/components/RoleGate";
import { RideCard } from "@/components/RideCard";
import { CarIcon, CheckIcon, ShieldIcon } from "@/components/icons";

export default function DriverDashboardPage() {
  const { state, user } = useRequireRole("driver");
  const router = useRouter();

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
  const rides = ridesForDriver(state, user.id);
  const activeRides = rides.filter((r) => r.status === "active");
  const openSeats = activeRides.reduce((sum, r) => sum + r.seatsAvailable, 0);
  const driverBookings = bookingsForDriver(state, user.id);
  const earnings = driverEarnings(state, user.id);

  function resetDemo() {
    actions.resetDemo();
    router.push("/login");
  }

  function completeVerification() {
    if (!user) return;
    actions.verifyDriver(user.id);
  }

  return (
    <div className="page">
      <div className="container">
        <div className="dash-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Driver dashboard
            </span>
            <h1 className="page-title mt-2">Welcome, {user.name}</h1>
            <p className="page-lead">
              Publish your daily route and let passengers book the empty seats.
            </p>
          </div>
          <div className="row row-wrap">
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetDemo}>
              Reset demo data
            </button>
            {profile?.status === "verified" && vehicle?.verified ? (
              <Link href="/driver/rides/new" className="btn btn-primary">
                <CarIcon />
                Publish a ride
              </Link>
            ) : null}
          </div>
        </div>

        {!profile ? (
          <div className="empty">
            <div className="empty-icon">
              <ShieldIcon />
            </div>
            <h2 className="empty-title">Finish your driver registration</h2>
            <p className="empty-text">
              Register your CNIC, license and car to get verified. Verified drivers can publish
              rides and receive bookings.
            </p>
            <Link href="/driver/register" className="btn btn-primary">
              Register as a driver
            </Link>
          </div>
        ) : profile.status === "pending" || !vehicle?.verified ? (
          <div className="card card-pad stack">
            <div className="row-between row-wrap">
              <div>
                <span className="badge badge-amber">Pending verification</span>
                <h2 className="card-title mt-2">One demo check left</h2>
              </div>
              <span className="badge badge-slate">{profile.cnicMasked}</span>
            </div>
            <p className="muted">
              Your profile and vehicle are saved, but you cannot publish rides until the demo check
              marks you verified.
            </p>
            <div className="row row-wrap">
              <button type="button" className="btn btn-primary" onClick={completeVerification}>
                Complete demo verification
                <ShieldIcon />
              </button>
              <Link href="/driver/register" className="btn btn-ghost">
                Review registration
              </Link>
            </div>
          </div>
        ) : (
          <div className="stack-lg">
            <div className="card-tint">
              <div className="identity-line">
                <span className="avatar avatar-lg">
                  {user.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")}
                </span>
                <div>
                  <div className="row row-wrap">
                    <strong style={{ fontSize: "1.1rem", fontWeight: 800 }}>{user.name}</strong>
                    <span className="badge badge-green">
                      <ShieldIcon /> Verified driver
                    </span>
                    <span className="badge badge-teal">
                      <ShieldIcon /> Insured rides
                    </span>
                  </div>
                  <p className="muted small mt-2">
                    {user.phone} · CNIC {profile.cnicMasked} · License {profile.licenseNo}
                  </p>
                </div>
              </div>
              <p className="hint mt-4">
                <CheckIcon
                  style={{ width: 13, height: 13, display: "inline", verticalAlign: "-2px" }}
                />{" "}
                Verification is simulated for the demo. Every confirmed booking includes mock
                accident cover up to PKR 500,000.
              </p>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-label">My rides</div>
                <div className="stat-value">{rides.length}</div>
                <div className="stat-note">Newest first below</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Active rides</div>
                <div className="stat-value">{activeRides.length}</div>
                <div className="stat-note">Open for bookings</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Seats open</div>
                <div className="stat-value">{openSeats}</div>
                <div className="stat-note">Across active rides</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Earnings</div>
                <div className="stat-value">{formatPkr(earnings)}</div>
                <div className="stat-note">Confirmed bookings only</div>
              </div>
            </div>

            <section>
              <div className="section-head">
                <div>
                  <h2 className="section-title">My rides</h2>
                  <p className="section-lead">
                    Passengers searching these towns on matching dates will see these rides.
                  </p>
                </div>
                <Link href="/driver/rides/new" className="btn btn-primary">
                  <CarIcon />
                  Publish a ride
                </Link>
              </div>

              {rides.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">
                    <CarIcon />
                  </div>
                  <h3 className="empty-title">No rides published yet</h3>
                  <p className="empty-text">
                    Publish your first ride with your towns, time, seats, fare and pickup/drop
                    radius.
                  </p>
                  <Link href="/driver/rides/new" className="btn btn-primary">
                    Publish your first ride
                  </Link>
                </div>
              ) : (
                <div className="stack">
                  {rides.map((ride) => (
                    <RideCard key={ride.id} ride={ride} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="section-head">
                <div>
                  <h2 className="section-title">Bookings</h2>
                  <p className="section-lead">
                    Passengers who booked your rides, newest first. You earn the fare subtotal;
                    cancelled bookings count zero.
                  </p>
                </div>
              </div>

              {driverBookings.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">
                    <CarIcon />
                  </div>
                  <h3 className="empty-title">No bookings yet</h3>
                  <p className="empty-text">
                    When a passenger books a seat, their name, phone, travel date, pickup/drop towns
                    and fare breakdown will show here.
                  </p>
                </div>
              ) : (
                <div>
                  {driverBookings.map((booking) => {
                    const passenger = userById(state, booking.passengerId);
                    const passengerName = passenger?.name ?? "Passenger";
                    const passengerInitials = passengerName
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? "")
                      .join("");
                    const ride = rideById(state, booking.rideId);
                    const routeFrom = getArea(ride?.fromAreaId ?? "")?.name ?? "?";
                    const routeTo = getArea(ride?.toAreaId ?? "")?.name ?? "?";
                    const pickupName =
                      getArea(booking.pickupAreaId)?.name ?? booking.pickupAreaId;
                    const dropName = getArea(booking.dropAreaId)?.name ?? booking.dropAreaId;

                    return (
                      <div
                        key={booking.id}
                        className={`booking-row${booking.status === "cancelled" ? " cancelled" : ""}`}
                      >
                        <div className="booking-passenger">
                          <span className="avatar">{passengerInitials}</span>
                          <div>
                            <strong>{passengerName}</strong>
                            <span>{passenger?.phone ?? "—"}</span>
                          </div>
                        </div>
                        <div className="booking-grid">
                          <div>
                            <span className="booking-cell-label">Travel date</span>
                            <span className="booking-cell-value">
                              {formatDate(booking.travelDate)}
                            </span>
                          </div>
                          <div>
                            <span className="booking-cell-label">Route</span>
                            <span className="booking-cell-value">
                              {routeFrom} → {routeTo}
                            </span>
                          </div>
                          <div>
                            <span className="booking-cell-label">Pickup → Drop</span>
                            <span className="booking-cell-value">
                              {pickupName} → {dropName}
                            </span>
                          </div>
                          <div>
                            <span className="booking-cell-label">Seats</span>
                            <span className="booking-cell-value">{booking.seats}</span>
                          </div>
                          <div>
                            <span className="booking-cell-label">Payment</span>
                            <span className="booking-cell-value">
                              {booking.paymentMethod === "online" ? "Online (demo)" : "Cash"} ·{" "}
                              {booking.paymentStatus === "paid" ? "Paid" : "Pay on ride"}
                            </span>
                          </div>
                          <div>
                            <span className="booking-cell-label">Status</span>
                            <span className="booking-cell-value">
                              {booking.status === "confirmed" ? "Confirmed" : "Cancelled"}
                            </span>
                          </div>
                        </div>
                        <div className="booking-side">
                          <strong>{formatPkr(booking.fareTotal)}</strong>
                          <span className="muted small">
                            Fare {formatPkr(booking.fareSubtotal)} + fee{" "}
                            {formatPkr(booking.platformFee)}
                          </span>
                          {booking.status === "confirmed" ? (
                            <span className="muted small">
                              You earn {formatPkr(booking.driverEarning)}
                            </span>
                          ) : (
                            <span className="muted small">
                              Not earned — cancelled
                              {booking.refundStatus === "refunded"
                                ? ` · refunded ${formatPkr(booking.refundAmount)} (demo)`
                                : ""}
                            </span>
                          )}
                          <span className="muted small">{booking.id}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="card card-pad">
              <div className="row-between row-wrap">
                <div>
                  <h2 className="card-title">Your vehicle</h2>
                  <p className="muted small">Registered with your driver profile.</p>
                </div>
                <span className="badge badge-green">
                  <CheckIcon /> Verified vehicle
                </span>
              </div>
              <hr className="divider" />
              <div className="row row-wrap" style={{ gap: 12 }}>
                <span className="feature-icon" style={{ marginBottom: 0 }}>
                  <CarIcon />
                </span>
                <div>
                  <div className="strong">
                    {vehicle.make} {vehicle.model}
                  </div>
                  <div className="muted small">
                    {vehicle.color} · Plate {vehicle.plate} · {vehicle.seats} seats
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
