"use client";

import { useState } from "react";
import Link from "next/link";
import { useAppState } from "@/lib/store";
import { searchRides, todayISO, userById } from "@/lib/sathchalo";
import { AREAS, getArea } from "@/lib/areas";
import { formatDate } from "@/lib/format";
import { RideCard } from "@/components/RideCard";
import { PageLoading } from "@/components/RoleGate";
import { SearchIcon } from "@/components/icons";

export default function SearchPage() {
  const { state } = useAppState();
  const [date, setDate] = useState(() => todayISO());
  const [fromAreaId, setFromAreaId] = useState("gulshan-e-iqbal");
  const [toAreaId, setToAreaId] = useState("korangi");
  const [seats, setSeats] = useState("1");
  const [acOnly, setAcOnly] = useState(false);
  const [womenOnly, setWomenOnly] = useState(false);

  if (!state) {
    return (
      <div className="page">
        <div className="container">
          <PageLoading />
        </div>
      </div>
    );
  }

  const today = todayISO();
  const results = searchRides(state, {
    date,
    fromAreaId,
    toAreaId,
    seats: Number(seats),
    acOnly,
    womenOnly,
    today,
  });
  const fromName = getArea(fromAreaId)?.name ?? "From";
  const toName = getArea(toAreaId)?.name ?? "To";
  const role = state.session?.role ?? null;

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Find a ride
            </span>
            <h1 className="page-title mt-2">Find a ride across Karachi</h1>
            <p className="page-lead">
              Pick a date and two towns. Verified drivers with insured rides are shown with their
              seats, fare and pickup/drop radius.
            </p>
          </div>
          {role === "passenger" ? (
            <Link href="/bookings" className="btn btn-ghost">
              My bookings
            </Link>
          ) : role === "driver" ? (
            <Link href="/driver/dashboard" className="btn btn-ghost">
              Driver dashboard
            </Link>
          ) : (
            <Link href="/login" className="btn btn-ghost">
              Sign in to book
            </Link>
          )}
        </div>

        <section className="card search-card" aria-label="Search filters">
          <div className="filter-grid">
            <div className="field">
              <label className="label" htmlFor="search-date">
                Date
              </label>
              <input
                id="search-date"
                className="input"
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="search-from">
                From
              </label>
              <select
                id="search-from"
                className="select"
                value={fromAreaId}
                onChange={(e) => setFromAreaId(e.target.value)}
              >
                <option value="">Select town</option>
                {AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="search-to">
                To
              </label>
              <select
                id="search-to"
                className="select"
                value={toAreaId}
                onChange={(e) => setToAreaId(e.target.value)}
              >
                <option value="">Select town</option>
                {AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="search-seats">
                Seats needed
              </label>
              <select
                id="search-seats"
                className="select"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
              >
                {["1", "2", "3", "4", "5", "6"].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === "1" ? "seat" : "seats"}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="filter-checks">
            <label className="check">
              <input
                type="checkbox"
                checked={acOnly}
                onChange={(e) => setAcOnly(e.target.checked)}
              />
              AC only
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={womenOnly}
                onChange={(e) => setWomenOnly(e.target.checked)}
              />
              Women only
            </label>
            <span className="hint" style={{ marginLeft: "auto" }}>
              Searches exact towns. Pickup and drop near each town are checked when you book.
            </span>
          </div>
        </section>

        <div className="results-head">
          <h2 className="results-title">
            {results.length} {results.length === 1 ? "ride" : "rides"} found
          </h2>
          <span className="muted small">
            {fromName} → {toName} · {date ? formatDate(date) : "Choose a date"} · {seats}{" "}
            {seats === "1" ? "seat" : "seats"}
            {acOnly ? " · AC" : ""}
            {womenOnly ? " · Women only" : ""}
          </span>
        </div>

        {results.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <SearchIcon />
            </div>
            <h3 className="empty-title">No rides match your search</h3>
            <p className="empty-text">
              Try another date, town pair, fewer seats or turn off a filter. If a ride is full it
              will not appear here.
            </p>
          </div>
        ) : (
          <div className="result-list">
            {results.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                driverName={userById(state, ride.driverId)?.name}
                href={`/rides/${ride.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
