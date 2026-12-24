"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { actions, useAppState } from "@/lib/store";
import { isOtpValid, normalizePhone, type Role } from "@/lib/sathchalo";
import { PageLoading } from "@/components/RoleGate";
import { ArrowRightIcon, CarIcon, ShieldIcon, UsersIcon } from "@/components/icons";

export default function LoginPage() {
  const { state, hydrated } = useAppState();
  const router = useRouter();

  const [role, setRole] = useState<Role>("passenger");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const session = hydrated ? state?.session ?? null : null;

  useEffect(() => {
    if (!hydrated || !state?.session) return;
    const active = state.session;
    if (active.role === "driver") {
      const profile = state.drivers.find((d) => d.userId === active.userId);
      router.replace(profile?.status === "verified" ? "/driver/dashboard" : "/driver/register");
    } else {
      router.replace("/search");
    }
  }, [hydrated, state, router]);

  if (!hydrated || session) {
    return (
      <div className="page">
        <div className="container">
          <PageLoading label={session ? "Taking you to your account…" : "Loading…"} />
        </div>
      </div>
    );
  }

  function chooseRole(nextRole: Role) {
    setRole(nextRole);
    setStep("phone");
    setOtp("");
    setError(null);
    setNotice(null);
  }

  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!normalizePhone(phone)) {
      setError("Enter a valid Pakistani mobile number like 0300-1234567.");
      return;
    }
    setOtp("");
    setStep("otp");
  }

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isOtpValid(otp)) {
      setError("Incorrect OTP. For this demo the OTP is 1234.");
      return;
    }
    const res = actions.login({ role, phone, name, otp });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const user = res.data;
    if (user.role === "driver") {
      const profile = res.state.drivers.find((d) => d.userId === user.id);
      router.push(profile?.status === "verified" ? "/driver/dashboard" : "/driver/register");
    } else {
      router.push("/search");
    }
  }

  function handleDemo(which: Role) {
    setError(null);
    setNotice(null);
    const res = actions.demoLogin(which);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (which === "driver") {
      const profile = res.state.drivers.find((d) => d.userId === res.data.id);
      router.push(profile?.status === "verified" ? "/driver/dashboard" : "/driver/register");
    } else {
      router.push("/search");
    }
  }

  function handleReset() {
    actions.resetDemo();
    setRole("passenger");
    setStep("phone");
    setPhone("");
    setName("");
    setOtp("");
    setError(null);
    setNotice("Demo data reset. Every seed account, ride and booking is back.");
  }

  return (
    <div className="page">
      <div className="container">
        <div className="auth-grid">
          <section className="card auth-card">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Sign in to SathChalo
            </span>
            <h1 className="page-title mt-2">Welcome aboard</h1>
            <p className="page-lead">
              Choose your side of the ride. Driver and passenger accounts are separate, and this demo
              uses a mock OTP instead of real SMS.
            </p>

            <div className="mt-6 stack">
              <div className="segmented" role="tablist" aria-label="Choose your role">
                <button
                  type="button"
                  role="tab"
                  aria-selected={role === "driver"}
                  className={`seg-btn${role === "driver" ? " active" : ""}`}
                  onClick={() => chooseRole("driver")}
                >
                  <CarIcon /> I&apos;m a Driver
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={role === "passenger"}
                  className={`seg-btn${role === "passenger" ? " active" : ""}`}
                  onClick={() => chooseRole("passenger")}
                >
                  <UsersIcon /> I&apos;m a Passenger
                </button>
              </div>

              {notice ? <div className="alert alert-success">{notice}</div> : null}
              {error ? (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              ) : null}

              {step === "phone" ? (
                <form onSubmit={handleSendOtp} className="stack" noValidate>
                  <div className="field">
                    <label className="label" htmlFor="phone">
                      Mobile number
                    </label>
                    <input
                      id="phone"
                      className="input"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0300-1234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <span className="hint">
                      11 digits starting with 03. Existing accounts sign in with their phone.
                    </span>
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="name">
                      Your name
                    </label>
                    <input
                      id="name"
                      className="input"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Ali Khan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <span className="hint">
                      Needed only for a new account (2 to 40 characters). Existing accounts keep the
                      name they already have.
                    </span>
                  </div>
                  <div className="stack-sm">
                    <button type="submit" className="btn btn-primary btn-lg btn-block">
                      Send demo OTP
                      <ArrowRightIcon />
                    </button>
                    <span className="hint">
                      Demo only: no real SMS is sent. The OTP is shown on the next step.
                    </span>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerify} className="stack" noValidate>
                  <div className="row-between row-wrap">
                    <div>
                      <div className="strong">
                        {role === "driver" ? "Driver" : "Passenger"} sign-in
                      </div>
                      <div className="muted small">{normalizePhone(phone)}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setStep("phone");
                        setOtp("");
                        setError(null);
                      }}
                    >
                      Change number
                    </button>
                  </div>
                  <div className="otp-hint">
                    <span>Demo OTP (mock SMS)</span>
                    <strong>1234</strong>
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="otp">
                      Enter OTP
                    </label>
                    <input
                      id="otp"
                      className="input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={4}
                      placeholder="••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg btn-block">
                    Verify &amp; sign in
                    <ArrowRightIcon />
                  </button>
                  <p className="hint">
                    New {role === "driver" ? "driver" : "passenger"} accounts need a name (2 to 40
                    characters) on the previous step.
                  </p>
                </form>
              )}

              <p className="hint">
                <Link href="/" className="strong text-brand">
                  ← Back to home
                </Link>
              </p>
            </div>
          </section>

          <aside className="auth-aside">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Demo shortcuts
            </span>
            <h2>Jump straight into a seeded account</h2>
            <p className="aside-lead">
              Two verified drivers, a passenger and live rides are already seeded in this browser.
            </p>

            <div className="stack mt-6">
              <button type="button" className="demo-account" onClick={() => handleDemo("driver")}>
                <span className="demo-icon">
                  <CarIcon />
                </span>
                <span className="demo-meta">
                  <strong>Demo Driver</strong>
                  <span>Ahmed Raza · 0300-1234567 · verified Corolla</span>
                </span>
                <span className="demo-go">Sign in →</span>
              </button>

              <button type="button" className="demo-account" onClick={() => handleDemo("passenger")}>
                <span className="demo-icon">
                  <UsersIcon />
                </span>
                <span className="demo-meta">
                  <strong>Demo Passenger</strong>
                  <span>Sara Khan · 0300-7654321 · has one booking</span>
                </span>
                <span className="demo-go">Sign in →</span>
              </button>
            </div>

            <div className="auth-aside-foot">
              <span className="row" style={{ gap: 6 }}>
                <ShieldIcon style={{ width: 16, height: 16 }} />
                Demo data only
              </span>
              <button type="button" className="demo-reset" onClick={handleReset}>
                Reset demo data
              </button>
            </div>

            <p className="demo-note mt-4">
              Made-up names, phones, CNICs and plates only. Everything lives in localStorage in this
              browser. OTP, payments, refunds, verification and insurance are simulated for the
              hackathon demo — no real money or policies.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
