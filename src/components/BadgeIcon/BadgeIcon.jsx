import "./BadgeIcon.css";

// ─── Iconos SVG inline (heredan currentColor) ──────────────────
// Uno por categoría/icon — diseño minimalista line-art.

const ICONS = {
  star: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  flame: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c1.4 0 2.5-1.1 2.5-2.5 0-1.3-.8-2.6-2-3.5C13.8 12.9 16 11 16 8c0-2.2-1.8-4-4-4-.4 1.5-1 2.5-2 3.5C8.5 9 7 11.4 7 13.5c0 .8.2 1.5.5 2" />
    </svg>
  ),
  medal: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="15" r="6" />
      <path d="M8 9 5 3M16 9l3-6M9 12h6" />
    </svg>
  ),
  leaf: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 9-9h7v7a9 9 0 0 1-9 9z" />
      <path d="M4 20c5-5 9-9 16-16" />
    </svg>
  ),
  group: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  crown: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 7l5 5 5-8 5 8 5-5-2 13H4L2 7z" />
    </svg>
  ),
};

function getIcon(iconName, category) {
  return ICONS[iconName] ?? ICONS[category] ?? ICONS.star;
}

/**
 * BadgeIcon — círculo con SVG y label opcional.
 *
 * size: "sm" (48px) | "md" (72px) | "lg" (96px)
 * showName: muestra el nombre debajo del círculo
 */
export function BadgeIcon({ badge, size = "md", showName = false }) {
  const earned = !!badge.earned;
  const className = `badge-icon badge-icon--${size} badge-icon--${badge.category} ${
    earned ? "badge-icon--earned" : "badge-icon--locked"
  }`;

  const tooltip = earned
    ? `${badge.name} · ${badge.description}`
    : `Bloqueado: ${badge.description}`;

  return (
    <figure className="badge-icon-wrap">
      <div className={className} title={tooltip} aria-label={tooltip}>
        <div className="badge-icon-circle">
          {getIcon(badge.icon, badge.category)}
        </div>
        {!earned && (
          <div className="badge-icon-lock" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zM9 6a3 3 0 1 1 6 0v2H9V6z" />
            </svg>
          </div>
        )}
      </div>
      {showName && (
        <figcaption className="badge-icon-name">{badge.name}</figcaption>
      )}
    </figure>
  );
}
