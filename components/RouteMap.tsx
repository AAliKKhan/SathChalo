import { AREAS, getArea } from "@/lib/areas";
import type { Ride } from "@/lib/sathchalo";

const PAD = 20;
const SCALE = 10;
const px = (x: number) => PAD + x * SCALE;
const py = (y: number) => PAD + y * SCALE;

const X_GRID = [0, 5, 10, 15, 20, 25, 30, 35];
const Y_GRID = [0, 5, 10, 15, 20, 25, 30];

function anchorFor(x: number): "start" | "middle" | "end" {
  if (x > 290) return "end";
  if (x < 110) return "start";
  return "middle";
}

export function RouteMap({
  ride,
  pickupAreaId,
  dropAreaId,
}: {
  ride: Ride;
  pickupAreaId?: string;
  dropAreaId?: string;
}) {
  const from = getArea(ride.fromAreaId);
  const to = getArea(ride.toAreaId);
  if (!from || !to) return null;

  const pickup = pickupAreaId ? getArea(pickupAreaId) : undefined;
  const drop = dropAreaId ? getArea(dropAreaId) : undefined;
  const pickupMarker =
    pickup && pickup.id !== from.id && pickup.id !== to.id ? pickup : undefined;
  const dropMarker = drop && drop.id !== from.id && drop.id !== to.id ? drop : undefined;
  const halo = {
    paintOrder: "stroke" as const,
    stroke: "#ffffff",
    strokeWidth: 3,
    strokeLinejoin: "round" as const,
  };

  const fromX = px(from.x);
  const fromY = py(from.y);
  const toX = px(to.x);
  const toY = py(to.y);

  return (
    <svg
      viewBox="0 0 400 360"
      className="map-svg"
      role="img"
      aria-label={`Route map from ${from.name} to ${to.name}`}
    >
      <g stroke="#e2e8f0" strokeWidth="1">
        {X_GRID.map((km) => (
          <line key={`x-${km}`} x1={px(km)} y1={PAD} x2={px(km)} y2={340} />
        ))}
        {Y_GRID.map((km) => (
          <line key={`y-${km}`} x1={PAD} y1={py(km)} x2={380} y2={py(km)} />
        ))}
      </g>

      <circle
        cx={fromX}
        cy={fromY}
        r={ride.pickupRadiusKm * SCALE}
        fill="rgba(5,150,105,0.08)"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />
      <circle
        cx={toX}
        cy={toY}
        r={ride.dropRadiusKm * SCALE}
        fill="rgba(13,148,136,0.08)"
        stroke="#0d9488"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />

      <line x1={fromX} y1={fromY} x2={toX} y2={toY} stroke="#059669" strokeWidth="3" strokeLinecap="round" />

      {AREAS.map((a) => (
        <circle key={a.id} cx={px(a.x)} cy={py(a.y)} r={3} fill="#cbd5e1" />
      ))}

      {pickupMarker ? (
        <circle cx={px(pickupMarker.x)} cy={py(pickupMarker.y)} r={5.5} fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
      ) : null}
      {dropMarker ? (
        <circle cx={px(dropMarker.x)} cy={py(dropMarker.y)} r={5.5} fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
      ) : null}

      <circle cx={fromX} cy={fromY} r={6.5} fill="#059669" stroke="#ffffff" strokeWidth="2" />
      <circle cx={toX} cy={toY} r={6.5} fill="#0d9488" stroke="#ffffff" strokeWidth="2" />

      <text
        x={fromX}
        y={fromY - 12}
        textAnchor={anchorFor(fromX)}
        fontSize="11"
        fontWeight="700"
        fill="#0f172a"
        {...halo}
      >
        {from.name}
      </text>
      <text
        x={toX}
        y={toY + 18}
        textAnchor={anchorFor(toX)}
        fontSize="11"
        fontWeight="700"
        fill="#0f172a"
        {...halo}
      >
        {to.name}
      </text>

      {pickupMarker ? (
        <text
          x={px(pickupMarker.x)}
          y={py(pickupMarker.y) + 18}
          textAnchor={anchorFor(px(pickupMarker.x))}
          fontSize="10"
          fontWeight="700"
          fill="#b45309"
          {...halo}
        >
          Pickup: {pickupMarker.name}
        </text>
      ) : null}
      {dropMarker ? (
        <text
          x={px(dropMarker.x)}
          y={py(dropMarker.y) - 10}
          textAnchor={anchorFor(px(dropMarker.x))}
          fontSize="10"
          fontWeight="700"
          fill="#1d4ed8"
          {...halo}
        >
          Drop: {dropMarker.name}
        </text>
      ) : null}
    </svg>
  );
}
