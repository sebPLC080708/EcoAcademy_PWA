import "./StreakBadge.css";

function FlameIcon({ animated }) {
  return (
    <svg
      className={`sb-flame${animated ? " sb-flame--animated" : ""}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2c0 2-1 3.5-2.5 5C8 8.5 7 10.5 7 13a5 5 0 0 0 5 5 5 5 0 0 0 5-5c0-1.5-.5-3-1.5-4.5C15 7 14 5 14 3.5 13 4 12 2 12 2zm0 9c.5 0 1 .5 1 1.5s-.5 1.5-1 1.5-1-.5-1-1.5.5-1.5 1-1.5z" />
    </svg>
  );
}

/**
 * StreakBadge — chip / bloque para mostrar la racha del usuario.
 *
 * variant:
 *   "compact" → chip para el Header
 *   "large"   → bloque destacado para la página de logros
 *
 * Si streak es 0, retorna null (no se muestra).
 */
export function StreakBadge({ streak = 0, variant = "compact" }) {
  if (!streak || streak < 1) return null;

  const animated = streak >= 3;
  const label = streak === 1 ? "día" : "días";

  if (variant === "large") {
    return (
      <div className="sb sb--large" title={`Racha de ${streak} ${label}`}>
        <FlameIcon animated={animated} />
        <div className="sb-body">
          <span className="sb-value">{streak}</span>
          <span className="sb-label">
            {streak === 1 ? "día de racha" : "días de racha"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <span
      className="sb sb--compact"
      title={`Racha actual: ${streak} ${label}`}
      aria-label={`Racha de ${streak} ${label}`}
    >
      <FlameIcon animated={animated} />
      <span className="sb-value">{streak}</span>
    </span>
  );
}
