import "./Dashboard.css";
import { Link, useLoaderData, useNavigate } from "react-router";
import { useInvitations } from "../../hooks/useInvitations.js";
import { InvitationCard } from "../../components/InvitationCard/InvitationCard.jsx";
import CourseCard from "../../components/CourseCard/CourseCard";
import { BadgeGrid } from "../../components/BadgeGrid/BadgeGrid";
import { ChallengeList } from "../../components/ChallengeList/ChallengeList";
import { useAuth } from "../../hooks/useAuth";

function Dashboard() {
  const { courses, pendingInvitations, badges, challenges } = useLoaderData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { invitations, error, handleAccept, handleReject } =
    useInvitations(pendingInvitations);

  const isStudent = user?.role === "student";
  // Tomamos los 6 destacados (ya vienen ordenados por earned DESC)
  const earnedBadges = (badges ?? []).filter((b) => b.earned);
  const featuredBadges = (badges ?? []).slice(0, 6);

  // Retos: activos primero, luego completados (orden viene del backend)
  const activeChallenges = (challenges ?? []).filter((c) => !c.completed);

  return (
    <section className="main">
      {invitations.length > 0 && (
        <div className="invitation-section">
          <div className="invitation-section-inner">
            <div className="invitation-section-header">
              <span className="invitation-section-dot" aria-hidden="true" />
              <h2 className="invitation-section-title">
                {invitations.length === 1
                  ? "Tienes 1 invitación pendiente"
                  : `Tienes ${invitations.length} invitaciones pendientes`}
              </h2>
            </div>
            {error && <p className="invitation-section-error">{error}</p>}
            <div className="invitation-list">
              {invitations.map((inv) => (
                <InvitationCard
                  key={inv.invitationId}
                  id={inv.invitationId}
                  groupName={inv.groupName}
                  sender={inv.inviterName}
                  dateSent={inv.createdAt}
                  onAccept={async (id) => {
                    const ok = await handleAccept(id);
                    if (ok) navigate(0);
                  }}
                  onReject={handleReject}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {isStudent && activeChallenges.length > 0 && (
        <section className="dash-challenges">
          <div className="dash-challenges-header">
            <div>
              <h2 className="dash-challenges-title">Tus retos activos</h2>
              <p className="dash-challenges-subtitle">
                Complétalos antes de que expiren para ganar puntos extra.
              </p>
            </div>
          </div>
          <ChallengeList challenges={activeChallenges} />
        </section>
      )}

      {courses.length === 0 ? (
        <div className="dashboard-empty">
          <h2>No tienes cursos en progreso</h2>
          <p>Explora el catálogo o acepta una invitación para comenzar.</p>
        </div>
      ) : (
        <>
          <div className="course-counter">
            <h2>
              Tienes {courses.length} curso{courses.length !== 1 ? "s" : ""} en
              progreso
            </h2>
            <hr />
          </div>
          <div className="course-layout">
            {courses.map((card) => (
              <div className="course" key={card.id}>
                <CourseCard course={card} url={`/courses/${card.id}`} />
              </div>
            ))}
          </div>
        </>
      )}

      {isStudent && badges && badges.length > 0 && (
        <section className="dash-badges">
          <div className="dash-badges-header">
            <div>
              <h2 className="dash-badges-title">Tus logros</h2>
              <p className="dash-badges-subtitle">
                {earnedBadges.length} de {badges.length} insignias desbloqueadas
              </p>
            </div>
            <Link to="/me/achievements" className="dash-badges-link">
              Ver todos →
            </Link>
          </div>
          <BadgeGrid badges={featuredBadges} size="md" showNames />
        </section>
      )}
    </section>
  );
}

export default Dashboard;
