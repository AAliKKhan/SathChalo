"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { actions } from "@/lib/store";
import { driverForUser, vehicleForDriver } from "@/lib/sathchalo";
import { PageLoading, useRequireRole } from "@/components/RoleGate";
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
              Your daily route, seats and bookings live here. Publish a ride and let passengers book
              the empty seats.
            </p>
          </div>
          <div className="row row-wrap">
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetDemo}>
              Reset demo data
            </button>
            <Link href="/driver/rides/new" className="btn btn-primary">
              <CarIcon />
              Publish a ride
            </Link>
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

            <div className="card card-pad row-between row-wrap">
              <div>
                <h2 className="card-title">Ready for your first ride?</h2>
                <p className="muted small mt-2">
                  Set your towns, time, schedule, seats, fare and pickup/drop radius.
                </p>
              </div>
              <Link href="/driver/rides/new" className="btn btn-primary">
                Publish a ride
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
