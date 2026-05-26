import "./BadgeGrid.css";
import { BadgeIcon } from "../BadgeIcon/BadgeIcon";

const CATEGORY_ORDER = [
  "onboarding",
  "consistency",
  "mastery",
  "topic",
  "social",
  "special",
];

const CATEGORY_LABELS = {
  onboarding: "Primeros pasos",
  consistency: "Constancia",
  mastery: "Maestría",
  topic: "Especialización",
  social: "Comunidad",
  special: "Especiales",
};

function groupByCategory(badges) {
  const grouped = {};
  for (const badge of badges) {
    (grouped[badge.category] ??= []).push(badge);
  }
  return grouped;
}

/**
 * BadgeGrid — muestra un conjunto de badges.
 *
 * Props:
 *   badges     — array de badge objects
 *   groupBy    — "category" para mostrar secciones por categoría, "none" para grid plano
 *   size       — tamaño del BadgeIcon ("sm" | "md" | "lg")
 *   showNames  — muestra el nombre debajo de cada badge
 */
export function BadgeGrid({
  badges,
  groupBy = "none",
  size = "md",
  showNames = true,
}) {
  if (!badges || badges.length === 0) {
    return (
      <p className="badge-grid-empty">No hay logros para mostrar todavía.</p>
    );
  }

  if (groupBy !== "category") {
    return (
      <div className="badge-grid">
        {badges.map((badge) => (
          <BadgeIcon
            key={badge.id ?? badge.code}
            badge={badge}
            size={size}
            showName={showNames}
          />
        ))}
      </div>
    );
  }

  const grouped = groupByCategory(badges);
  const earnedCount = (list) => list.filter((b) => b.earned).length;

  return (
    <div className="badge-grid-grouped">
      {CATEGORY_ORDER.filter((cat) => grouped[cat]?.length > 0).map((cat) => (
        <section key={cat} className="badge-grid-section">
          <header className="badge-grid-section-header">
            <h3 className="badge-grid-section-title">{CATEGORY_LABELS[cat]}</h3>
            <span className="badge-grid-section-count">
              {earnedCount(grouped[cat])} / {grouped[cat].length}
            </span>
          </header>
          <div className="badge-grid">
            {grouped[cat].map((badge) => (
              <BadgeIcon
                key={badge.id ?? badge.code}
                badge={badge}
                size={size}
                showName={showNames}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
