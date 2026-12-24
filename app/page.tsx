import Link from "next/link";
import { ArrowRightIcon, CheckIcon, ShieldIcon, SparkIcon } from "@/components/icons";

export default function HomePage() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="hero-badge">
            <SparkIcon style={{ width: 15, height: 15 }} />
            Karachi carpooling for daily routes
          </span>
          <h1 className="hero-title">
            Your daily commute has empty seats. <em>Turn them into income.</em>
          </h1>
          <p className="hero-lead">
            SathChalo connects drivers who travel the same route every day with passengers who want an
            affordable, door-to-door ride — with verified drivers and insured trips.
          </p>
          <div className="hero-actions">
            <Link href="/login" className="btn btn-primary btn-lg">
              Get started
              <ArrowRightIcon />
            </Link>
            <a href="#how" className="btn btn-outline btn-lg">
              See how it works
            </a>
          </div>
          <div className="hero-points">
            <span className="hero-point">
              <CheckIcon /> Verified drivers
            </span>
            <span className="hero-point">
              <ShieldIcon /> Insured rides
            </span>
            <span className="hero-point">
              <CheckIcon /> Fixed PKR fares
            </span>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-panel-head">
            <span className="hero-panel-title">Sample daily ride</span>
            <span className="badge badge-green">
              <ShieldIcon /> Verified driver
            </span>
          </div>
          <div className="mini-route">
            <span className="mini-town">Gulshan-e-Iqbal</span>
            <span className="mini-line" />
            <span className="mini-town">Korangi</span>
          </div>
          <p className="muted small">Daily · 07:30 AM · Toyota Corolla (white) · AC</p>
          <div className="hero-seat-row">
            <div className="hero-seat taken">Booked</div>
            <div className="hero-seat">Seat free</div>
            <div className="hero-seat">Seat free</div>
            <div className="hero-seat">Seat free</div>
            <div className="hero-seat">Seat free</div>
            <div className="hero-seat">Seat free</div>
          </div>
          <div className="hero-panel-foot">
            <div>
              <div className="price-big">PKR 180</div>
              <div className="muted small">per seat · 10% demo platform fee</div>
            </div>
            <span className="badge badge-teal">5 km pickup &amp; drop radius</span>
          </div>
        </div>
      </div>
    </section>
  );
}
