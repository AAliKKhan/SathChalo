import Link from "next/link";
import { describeSchedule, type Ride } from "@/lib/sathchalo";
import { getArea } from "@/lib/areas";
import {
  ArrowRightIcon,
  CalendarIcon,
  CarIcon,
  ClockIcon,
  MapPinIcon,
  UsersIcon,
} from "@/components/icons";

export function RideCard({
  ride,
  driverName,
  href,
  action,
}: {
  ride: Ride;
  driverName?: string;
  href?: string;
  action?: React.ReactNode;
}) {
  const from = getArea(ride.fromAreaId);
  const to = getArea(ride.toAreaId);
  const fromName = from?.name ?? ride.fromAreaId;
  const toName = to?.name ?? ride.toAreaId;
  const seatsText = `${ride.seatsAvailable} of ${ride.seatsTotal} seats left`;

  return (
    <article className="ride-card">
      <div>
        <div className="ride-card-top">
          <span className="route-line">
            <strong className="town">{fromName}</strong>
            <span className="route-arrow">
              <ArrowRightIcon />
            </span>
            <strong className="town">{toName}</strong>
          </span>
          {ride.status === "full" ? (
            <span className="badge badge-amber">Full</span>
          ) : (
            <span className="badge badge-green">Active</span>
          )}
        </div>

        {driverName ? (
          <div className="ride-meta">
            <span className="ride-meta-item">
              <CarIcon /> {driverName}
            </span>
          </div>
        ) : null}

        <div className="ride-card-facts">
          <span className="ride-meta-item">
            <CalendarIcon /> {describeSchedule(ride)}
          </span>
          <span className="ride-meta-item">
            <ClockIcon /> {ride.time}
          </span>
          <span className="ride-meta-item">
            <UsersIcon /> {ride.seatsTotal} seats total
          </span>
          <span className="ride-meta-item">
            <MapPinIcon /> Pickup within {ride.pickupRadiusKm} km · Drop within {ride.dropRadiusKm} km
          </span>
        </div>

        {(ride.womenOnly || ride.ac) && (
          <div className="ride-tags">
            {ride.womenOnly ? <span className="chip chip-ok">Women only</span> : null}
            {ride.ac ? <span className="chip">AC</span> : null}
          </div>
        )}
      </div>

      <div className="ride-card-side">
        <div>
          <div className="price">PKR {ride.farePerSeat.toLocaleString("en-PK")}</div>
          <div className="price-unit">per seat</div>
        </div>
        <div className={ride.seatsAvailable <= 1 ? "seat-left low" : "seat-left"}>{seatsText}</div>
        {action}
        {href ? (
          <Link href={href} className="btn btn-primary btn-sm">
            View ride
            <ArrowRightIcon />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
