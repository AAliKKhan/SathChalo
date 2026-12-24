"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { actions } from "@/lib/store";
import { driverForUser, vehicleForDriver } from "@/lib/sathchalo";
import { PageLoading, useRequireRole } from "@/components/RoleGate";
import { CarIcon, CheckIcon, ShieldIcon } from "@/components/icons";

export default function DriverRegisterPage() {
  const { state, user } = useRequireRole("driver");
  const router = useRouter();
  const timer = useRef<number | null>(null);

  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cnic, setCnic] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState("");
  const [plate, setPlate] = useState("");
  const [seats, setSeats] = useState("6");
  const [cnicFile, setCnicFile] = useState("");
  const [licenseFile, setLicenseFile] = useState("");

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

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

  function runVerification() {
    if (!user) return;
    const userId = user.id;
    setVerifying(true);
    setError(null);
    timer.current = window.setTimeout(() => {
      const res = actions.verifyDriver(userId);
      if (!res.ok) {
        setError(res.error);
        setVerifying(false);
        return;
      }
      router.push("/driver/dashboard");
    }, 1400);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    const res = actions.registerDriver({
      userId: user.id,
      cnic,
      licenseNo,
      vehicle: { make, model, color, plate, seats: Number(seats) },
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    runVerification();
  }

  if (verifying) {
    return (
      <div className="page">
        <div className="container container-narrow">
          <div className="card card-pad">
            <div className="spinner-box" style={{ alignItems: "flex-start" }}>
              <div className="spinner" />
              <div>
                <h1 className="card-title">Checking documents…</h1>
                <p className="muted small mt-2">
                  Demo verification: checking CNIC, license and vehicle for {user.name}.
                </p>
                <div className="verify-anim">
                  <span />
                </div>
              </div>
            </div>
            <p className="hint mt-4">
              Mock check only — no NADRA, excise or real document check happens. Your CNIC is stored
              only as a mask like 42101-*******-1.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (profile?.status === "verified" && vehicle) {
    return (
      <div className="page">
        <div className="container container-narrow">
          <div className="card card-pad stack">
            <span className="badge badge-green">
              <ShieldIcon /> Verified driver
            </span>
            <h1 className="page-title">You are already verified</h1>
            <p className="muted">
              {user.name}, your driver profile and {vehicle.make} {vehicle.model} ({vehicle.plate})
              are verified. You can publish and manage rides from your dashboard.
            </p>
            <div className="row-wrap">
              <Link href="/driver/dashboard" className="btn btn-primary">
                Go to dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (profile?.status === "pending") {
    return (
      <div className="page">
        <div className="container container-narrow">
          <div className="card card-pad stack">
            <div className="row-between row-wrap">
              <div>
                <span className="badge badge-amber">Pending verification</span>
                <h1 className="page-title mt-2">Your documents are waiting for the demo check</h1>
              </div>
              <span className="badge badge-slate">{profile.cnicMasked}</span>
            </div>
            <p className="muted">
              {user.name}, your driver profile is saved as pending. In a real app a human or NADRA
              check would approve it. For this demo, run the check now to get verified and publish
              rides.
            </p>
            {error ? <div className="alert alert-error">{error}</div> : null}
            <div className="row-wrap">
              <button type="button" className="btn btn-primary" onClick={runVerification}>
                Complete demo verification
                <ShieldIcon />
              </button>
            </div>
            <p className="hint">
              Demo only: verification is simulated. Only the masked CNIC ({profile.cnicMasked}) and
              license number ({profile.licenseNo}) are stored.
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
              Driver registration
            </span>
            <h1 className="page-title mt-2">Register yourself and your car</h1>
            <p className="page-lead">
              Signed in as {user.name} ({user.phone}). Add your documents and vehicle so passengers
              see a verified driver and a verified car.
            </p>
          </div>
        </div>

        <form className="stack-lg" onSubmit={handleSubmit} noValidate>
          <section className="card card-pad stack">
            <div className="row" style={{ gap: 10 }}>
              <span className="feature-icon" style={{ marginBottom: 0 }}>
                <ShieldIcon />
              </span>
              <div>
                <h2 className="card-title">Your documents</h2>
                <p className="muted small">Only the masked CNIC and license number are stored.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="cnic">
                  CNIC number
                </label>
                <input
                  id="cnic"
                  className="input"
                  inputMode="numeric"
                  placeholder="42101-1234567-1"
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                />
                <span className="hint">
                  Saved only as a mask (for example 42101-*******-1). Use made-up numbers for the
                  demo.
                </span>
              </div>

              <div className="field">
                <label className="label" htmlFor="license">
                  Driving license number
                </label>
                <input
                  id="license"
                  className="input"
                  placeholder="KHI-DL-12345"
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                />
                <span className="hint">5 to 20 letters, numbers or dashes.</span>
              </div>

              <div className="field">
                <label className="label" htmlFor="cnic-file">
                  CNIC photo (simulated upload)
                </label>
                <input
                  id="cnic-file"
                  className="input"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setCnicFile(e.target.files?.[0]?.name ?? "")}
                />
                <span className="hint">
                  {cnicFile
                    ? `Attached for the demo (not uploaded): ${cnicFile}`
                    : "Optional — a simulated demo file is used. Nothing leaves your browser."}
                </span>
              </div>

              <div className="field">
                <label className="label" htmlFor="license-file">
                  License photo (simulated upload)
                </label>
                <input
                  id="license-file"
                  className="input"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setLicenseFile(e.target.files?.[0]?.name ?? "")}
                />
                <span className="hint">
                  {licenseFile
                    ? `Attached for the demo (not uploaded): ${licenseFile}`
                    : "Optional — a simulated demo file is used. Nothing leaves your browser."}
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
                <h2 className="card-title">Your vehicle</h2>
                <p className="muted small">Passengers see the make, model, color, plate and seats.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="make">
                  Make
                </label>
                <input
                  id="make"
                  className="input"
                  placeholder="Toyota"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="label" htmlFor="model">
                  Model
                </label>
                <input
                  id="model"
                  className="input"
                  placeholder="Corolla"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="label" htmlFor="color">
                  Color
                </label>
                <input
                  id="color"
                  className="input"
                  placeholder="White"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="label" htmlFor="plate">
                  Plate number
                </label>
                <input
                  id="plate"
                  className="input"
                  placeholder="AKN-421"
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                />
                <span className="hint">4 to 10 characters with at least one letter and one digit.</span>
              </div>

              <div className="field">
                <label className="label" htmlFor="seats">
                  Seats available for passengers
                </label>
                <select
                  id="seats"
                  className="select"
                  value={seats}
                  onChange={(e) => setSeats(e.target.value)}
                >
                  <option value="2">2 seats</option>
                  <option value="3">3 seats</option>
                  <option value="4">4 seats</option>
                  <option value="5">5 seats</option>
                  <option value="6">6 seats</option>
                </select>
                <span className="hint">Vehicle seats 2 to 6. A 6-seater fits the demo story.</span>
              </div>
            </div>
          </section>

          {error ? (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="row-between row-wrap">
            <p className="hint" style={{ maxWidth: 420 }}>
              Demo only: uploads are simulated, verification is a mock check, and all data stays in
              this browser.
            </p>
            <div className="row row-wrap">
              <Link href="/driver/dashboard" className="btn btn-ghost">
                Maybe later
              </Link>
              <button type="submit" className="btn btn-primary btn-lg">
                Submit for verification
                <ShieldIcon />
              </button>
            </div>
          </div>
        </form>

        <p className="hint mt-6">
          <CheckIcon style={{ width: 13, height: 13, display: "inline", verticalAlign: "-2px" }} />{" "}
          Already verified? Reloading a pending account lets you run the demo check again.
        </p>
      </div>
    </div>
  );
}
