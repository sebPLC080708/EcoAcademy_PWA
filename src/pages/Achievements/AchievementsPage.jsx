import "./AchievementsPage.css";
import { useLoaderData } from "react-router";
import { BadgeGrid } from "../../components/BadgeGrid/BadgeGrid";
import { ChallengeList } from "../../components/ChallengeList/ChallengeList";
import { Leaderboard } from "../../components/Leaderboard/Leaderboard";
import { PointsCounter } from "../../components/PointsCounter/PointsCounter";
import { StreakBadge } from "../../components/StreakBadge/StreakBadge";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function labelForSource(sourceType) {
  switch (sourceType) {
    case "lesson":    return "Lección completada";
    case "quiz":      return "Quiz aprobado";
    case "course":    return "Curso completado";
    case "badge":     return "Insignia ganada";
    case "challenge": return "Reto cumplido";
    default:          return sourceType;
  }
}

export function AchievementsPage() {
  const { points, badges, challenges, leaderboard } = useLoaderData();

  const earnedBadges = badges.filter((b) => b.earned);
  const totalBadges = badges.length;
  const activeChallenges = (challenges ?? []).filter((c) => !c.completed);
  const recentlyDone = (challenges ?? []).filter((c) => c.completed);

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

            {points?.currentStreak > 0 && (
              <StreakBadge
                streak={points.currentStreak}
                variant="large"
              />
            )}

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
          </div>
        </div>
      </header>

      <div className="ach-body">
        <div className="ach-body-inner">
          {/* ── Retos activos ── */}
          {activeChallenges.length > 0 && (
            <section className="ach-section">
              <h2 className="ach-section-title">Retos activos</h2>
              <ChallengeList challenges={activeChallenges} />
            </section>
          )}

          {/* ── Leaderboard del grupo ── */}
          {leaderboard && leaderboard.length > 0 && (
            <section className="ach-section">
              <h2 className="ach-section-title">Ranking de tu grupo</h2>
              <Leaderboard entries={leaderboard} />
            </section>
          )}

          {/* ── Catálogo de badges ── */}
          <section className="ach-section">
            <h2 className="ach-section-title">Insignias</h2>
            <BadgeGrid badges={badges} groupBy="category" size="lg" showNames />
          </section>

          {/* ── Retos cumplidos esta semana ── */}
          {recentlyDone.length > 0 && (
            <section className="ach-section">
              <h2 className="ach-section-title">Retos cumplidos esta semana</h2>
              <ChallengeList challenges={recentlyDone} />
            </section>
          )}

          {/* ── Actividad reciente ── */}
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
