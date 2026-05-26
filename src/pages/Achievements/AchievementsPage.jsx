import "./AchievementsPage.css";
import { useLoaderData } from "react-router";
import { BadgeGrid } from "../../components/BadgeGrid/BadgeGrid";
import { PointsCounter } from "../../components/PointsCounter/PointsCounter";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function AchievementsPage() {
  const { points, badges } = useLoaderData();

  const earnedBadges = badges.filter((b) => b.earned);
  const totalBadges = badges.length;

  return (
    <section className="ach-shell">
      <header className="ach-hero">
        <div className="ach-hero-inner">
          <p className="ach-hero-eyebrow">Tus logros</p>
          <h1 className="ach-hero-title">Mi progreso en EcoAcademy</h1>
          <p className="ach-hero-subtitle">
            Sigue completando lecciones, cursos y retos para desbloquear más
            insignias.
          </p>

          <div className="ach-stats">
            <PointsCounter
              points={points?.totalPoints ?? 0}
              variant="large"
            />

            <div className="ach-stat-card">
              <span className="ach-stat-value">
                {earnedBadges.length}
                <span className="ach-stat-total"> / {totalBadges}</span>
              </span>
              <span className="ach-stat-label">Insignias desbloqueadas</span>
            </div>

            <div className="ach-stat-card">
              <span className="ach-stat-value">
                {points?.longestStreak ?? 0}
              </span>
              <span className="ach-stat-label">
                Racha máxima (días seguidos)
              </span>
            </div>

            <div className="ach-stat-card">
              <span className="ach-stat-value">
                {points?.currentStreak ?? 0}
              </span>
              <span className="ach-stat-label">Racha actual</span>
            </div>
          </div>
        </div>
      </header>

      <div className="ach-body">
        <div className="ach-body-inner">
          <BadgeGrid badges={badges} groupBy="category" size="lg" showNames />

          {points?.recentEvents && points.recentEvents.length > 0 && (
            <section className="ach-recent">
              <h2 className="ach-recent-title">Actividad reciente</h2>
              <ul className="ach-recent-list">
                {points.recentEvents.map((event, i) => (
                  <li key={i} className="ach-recent-item">
                    <span className={`ach-recent-source ach-recent-source--${event.sourceType}`}>
                      {labelForSource(event.sourceType)}
                    </span>
                    <span className="ach-recent-points">
                      +{event.points} pts
                    </span>
                    <span className="ach-recent-date">
                      {formatDate(event.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}

function labelForSource(sourceType) {
  switch (sourceType) {
    case "lesson":
      return "Lección completada";
    case "quiz":
      return "Quiz aprobado";
    case "course":
      return "Curso completado";
    case "badge":
      return "Insignia ganada";
    case "challenge":
      return "Reto cumplido";
    default:
      return sourceType;
  }
}
