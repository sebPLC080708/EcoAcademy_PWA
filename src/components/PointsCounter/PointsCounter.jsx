import "./PointsCounter.css";

// Ícono SVG inline (hoja estilizada) — sin emojis, escalable y monocromo
// para que herede el color del padre vía currentColor.
function LeafIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 9-9h7v7a9 9 0 0 1-9 9z" />
      <path d="M4 20c5-5 9-9 16-16" />
    </svg>
  );
}

/**
 * PointsCounter — muestra los puntos totales del usuario.
 *
 * variant:
 *   "compact" → chip pequeño (uso en Header)
 *   "large"   → bloque destacado (uso en Profile, página de logros)
 *
 * El número se formatea con separadores de miles (es-MX).
 */
export function PointsCounter({ points = 0, variant = "compact" }) {
  const safePoints = Number.isFinite(points) ? points : 0;
  const formatted = safePoints.toLocaleString("es-MX");
  const label = safePoints === 1 ? "punto" : "puntos";

  if (variant === "large") {
    return (
      <div className="pc pc--large">
        <LeafIcon className="pc-icon" />
        <div className="pc-body">
          <span className="pc-value">{formatted}</span>
          <span className="pc-label">{label} acumulados</span>
        </div>
      </div>
    );
  }

  return (
    <span
      className="pc pc--compact"
      title={`${formatted} ${label}`}
      aria-label={`${formatted} ${label}`}
    >
      <LeafIcon className="pc-icon" />
      <span className="pc-value">{formatted}</span>
    </span>
  );
}
