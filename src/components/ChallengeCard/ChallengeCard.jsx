import "./ChallengeCard.css";

const TYPE_LABEL = {
  daily: "Diario",
  weekly: "Semanal",
  seasonal: "Especial",
};

// Calcula el texto de "tiempo restante" para mostrar urgencia.
function timeRemaining(expiresAt) {
  if (!expiresAt) return null;
  const now = Date.now();
  const end = new Date(expiresAt).getTime();
  const diffMs = end - now;
  if (diffMs <= 0) return "Expirado";

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days >= 1) return `Termina en ${days} día${days === 1 ? "" : "s"}`;
  if (hours >= 1) {
    const mins = Math.floor((diffMs / (1000 * 60)) % 60);
    return `Termina en ${hours}h ${mins}m`;
  }
  const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
  return `Termina en ${mins} min`;
}

/**
 * ChallengeCard — tarjeta visual para un user_challenge.
 *
 * Estados:
 *   - active (no completado, no expirado): barra de progreso + tiempo restante
 *   - completed: borde verde + check
 *   - expired: borde gris + leyenda "Expirado"
 */
export function ChallengeCard({ challenge }) {
  const {
    title,
    description,
    type,
    points,
    progress,
    target,
    completed,
    expiresAt,
  } = challenge;

  const percent = target > 0 ? Math.min((progress / target) * 100, 100) : 0;
  const remaining = timeRemaining(expiresAt);
  const isExpired = remaining === "Expirado" && !completed;

  const stateClass = completed
    ? "cc--completed"
    : isExpired
      ? "cc--expired"
      : "cc--active";

  return (
    <article className={`cc cc--${type} ${stateClass}`}>
      <header className="cc-header">
        <span className={`cc-type-badge cc-type-badge--${type}`}>
          {TYPE_LABEL[type] ?? type}
        </span>
        <span className="cc-points">+{points} pts</span>
      </header>

      <div className="cc-body">
        <h3 className="cc-title">{title}</h3>
        <p className="cc-description">{description}</p>
      </div>

      <div className="cc-progress">
        <div className="cc-progress-track">
          <div
            className="cc-progress-fill"
            style={{ width: `${percent}%` }}
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={target}
            role="progressbar"
          />
        </div>
        <span className="cc-progress-count">
          {progress} / {target}
        </span>
      </div>

      <footer className="cc-footer">
        {completed ? (
          <span className="cc-status cc-status--done">
            <CheckIcon /> Completado
          </span>
        ) : isExpired ? (
          <span className="cc-status cc-status--expired">Expirado</span>
        ) : (
          <span className="cc-status cc-status--time">{remaining}</span>
        )}
      </footer>
    </article>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
