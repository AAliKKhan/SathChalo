import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarIcon,
  CarIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  SearchIcon,
  ShieldIcon,
  SparkIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/icons";

export default function HomePage() {
  return (
    <>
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
              SathChalo connects drivers who travel the same route every day with passengers who
              want an affordable, door-to-door ride — with verified drivers and insured trips.
            </p>
            <div className="hero-actions">
              <Link href="/search" className="btn btn-primary btn-lg">
                Find a ride
                <ArrowRightIcon />
              </Link>
              <Link href="/login" className="btn btn-outline btn-lg">
                Offer your seats
              </Link>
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
            <p className="muted small">Ahmed Raza · Daily · 07:30 AM · Toyota Corolla (white) · AC</p>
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

      <section className="section" id="how">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              How it works
            </span>
            <h2 className="section-title mt-2">Three steps from empty seats to booked rides</h2>
            <p className="section-lead">
              No live tracking or surge pricing. Just a driver&apos;s fixed daily route and
              passengers who live or work near it.
            </p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-num">
                <CarIcon />
              </div>
              <h3>Driver registers and gets verified</h3>
              <p>
                A driver adds his CNIC (only a masked copy is kept), driving license and car, then
                completes demo verification. Profile and vehicle turn verified.
              </p>
            </div>
            <div className="step">
              <div className="step-num">
                <CalendarIcon />
              </div>
              <h3>He publishes his daily route</h3>
              <p>
                From town to town, seats, time, fare per seat, pickup/drop radius, AC and women-only
                options — daily, chosen weekdays, or a one-off date. Seats are capped at the car.
              </p>
            </div>
            <div className="step">
              <div className="step-num">
                <SearchIcon />
              </div>
              <h3>Passengers search, book and pay</h3>
              <p>
                A passenger picks a date and route, sees matching rides on the Karachi map with
                pickup/drop radius circles, books seats, and pays online (demo) or cash on the ride.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              The trust layer
            </span>
            <h2 className="section-title mt-2">Built for Karachi routes, not random trips</h2>
            <p className="section-lead">
              Everything is local to the city and to a driver&apos;s regular commute. The rules are
              strict and predictable, so both sides know what they get.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <span className="feature-icon">
                <ShieldIcon />
              </span>
              <h3>Verified drivers &amp; insured rides</h3>
              <p>
                Verified profile and vehicle badges, plus mock accident cover up to PKR 500,000 on
                every confirmed ride.
              </p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">
                <MapPinIcon />
              </span>
              <h3>Home pickup &amp; close drop-off</h3>
              <p>
                Passengers pick a pickup and drop town within the driver&apos;s radius (3–10 km),
                checked live on the map before booking.
              </p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">
                <WalletIcon />
              </span>
              <h3>Fixed fare, clear fee</h3>
              <p>
                Drivers set PKR 50–5,000 per seat. A 10% platform fee is added at checkout and the
                driver earns the fare subtotal.
              </p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">
                <ClockIcon />
              </span>
              <h3>Cancel to free the seats</h3>
              <p>
                A passenger can cancel a confirmed booking; the seats return to the ride and it can
                be booked again. Online (demo) bookings get a full refund, cash bookings get none.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Why SathChalo
            </span>
            <h2 className="section-title mt-2">Comfortable like a cab, priced like a bus seat</h2>
          </div>
          <div className="compare-wrap">
            <table className="compare">
              <thead>
                <tr>
                  <th></th>
                  <th className="col-brand">SathChalo</th>
                  <th>Ride-hailing app</th>
                  <th>Bus / rickshaw</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Price per seat</td>
                  <td className="col-brand">Fixed PKR fare set by the driver</td>
                  <td>Varies with demand</td>
                  <td>Low, but multiple rides</td>
                </tr>
                <tr>
                  <td>Pickup &amp; drop</td>
                  <td className="col-brand">Near your home and destination towns</td>
                  <td>Door to door</td>
                  <td>Fixed stops</td>
                </tr>
                <tr>
                  <td>Driver trust</td>
                  <td className="col-brand">Verified profile &amp; vehicle badges</td>
                  <td>Account only</td>
                  <td>None</td>
                </tr>
                <tr>
                  <td>Route &amp; schedule</td>
                  <td className="col-brand">Daily commute, known before booking</td>
                  <td>On demand</td>
                  <td>Fixed routes</td>
                </tr>
                <tr>
                  <td>Insurance badge</td>
                  <td className="col-brand">Mock cover up to PKR 500,000</td>
                  <td>Varies</td>
                  <td>None</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="hint mt-4">
            Demo only: verification, OTP, payments, refunds and insurance are simulated labels for
            the hackathon walkthrough, not real services.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Try the demo with a driver or a passenger account</h2>
              <p>
                Ahmed Raza and Fatima Noor are verified drivers with live rides. Sara Khan is a
                passenger with a booking you can cancel. OTP is <strong>1234</strong>.
              </p>
            </div>
            <div className="row row-wrap">
              <Link href="/login" className="btn btn-dark btn-lg">
                Sign in or use a demo account
                <ArrowRightIcon />
              </Link>
              <Link href="/search" className="btn btn-outline btn-lg">
                <UsersIcon /> Browse rides first
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
