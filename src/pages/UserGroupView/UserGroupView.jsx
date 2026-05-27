import "./UserGroupView.css";
import { useEffect } from "react";
import { useLoaderData, useNavigate } from "react-router";
import { MemberCardV2 } from "../../components/MemberCardV2/MemberCardV2";
import CourseCard from "../../components/CourseCard/CourseCard";
import { trackGroupView } from "../../api/me";
import { useAuth } from "../../hooks/useAuth";

function TeacherCard({ teacher, onClick }) {
  const initials = teacher.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <button
      type="button"
      className="ugv-teacher-card"
      onClick={() => onClick(teacher.id)}
    >
      <div className="ugv-teacher-avatar">
        {teacher.profileImg ? (
          <img
            src={teacher.profileImg}
            alt={teacher.name}
            className="ugv-teacher-avatar-img"
          />
        ) : (
          <span className="ugv-teacher-avatar-initials">{initials}</span>
        )}
      </div>
      <div className="ugv-teacher-info">
        <p className="ugv-teacher-name">{teacher.name}</p>
        {teacher.username && (
          <p className="ugv-teacher-username">@{teacher.username}</p>
        )}
      </div>
      <span className="ugv-teacher-badge">Docente</span>
      <span className="ugv-teacher-chevron" aria-hidden="true">›</span>
    </button>
  );
}

export function UserGroupView() {
  const { group, groupMembers, groupCourses, teacher, userInOrg } =
    useLoaderData();
  const navigate = useNavigate();
  const { setTotalPoints } = useAuth();

  // Dispara el reto diario "Visita a tu equipo" — fire-and-forget.
  // Solo cuenta si el usuario tiene un grupo asignado.
  useEffect(() => {
    if (!group) return;
    trackGroupView()
      .then((res) => {
        if (res?.newTotalPoints != null) setTotalPoints(res.newTotalPoints);
      })
      .catch(() => {});
  }, [group?.id]);

  if (!group) {
    const inOrg = !!userInOrg;
    return (
      <section className="ugv-main">
        <div className="ugv-no-group">
          <h2>
            {inOrg
              ? "Aún no perteneces a ningún grupo"
              : "No perteneces a ninguna organización"}
          </h2>
          <p>
            {inOrg
              ? "Tu docente debe invitarte a un grupo. Revisa tu Dashboard si tienes invitaciones pendientes."
              : "Para acceder a un grupo, primero únete a una organización desde tu perfil con el código que te dio tu docente."}
          </p>
          <button
            type="button"
            className="ugv-no-group-cta"
            onClick={() => navigate(inOrg ? "/dashboard" : "/profile")}
          >
            {inOrg ? "Ir al Dashboard" : "Ir a mi perfil"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="ugv-main">
      <div className="ugv-hero">
        <p className="ugv-hero-label">Mi Grupo</p>
        <h1 className="ugv-hero-name">{group.name}</h1>
        <hr className="ugv-hero-hr" />
        <div className="ugv-hero-stats">
          <div className="ugv-hero-stat">
            <strong>{groupMembers.length - 1}</strong>
            <span>{groupMembers.length === 1 ? "Alumno" : "Alumnos"}</span>
          </div>
          <div className="ugv-hero-stat">
            <strong>{groupCourses.length}</strong>
            <span>{groupCourses.length === 1 ? "curso" : "cursos"}</span>
          </div>
        </div>
      </div>

      <div className="ugv-content">
        <div className="ugv-section">
          {teacher && (
            <div className="ugv-teacher-section">
              <div className="ugv-section-header">
                <h2 className="ugv-section-title">Docente</h2>
              </div>
              <TeacherCard
                teacher={teacher}
                onClick={(id) => navigate(`/users/${id}`)}
              />
            </div>
          )}

          <div className="ugv-section-header ugv-section-header--spaced">
            <h2 className="ugv-section-title">Alumnos</h2>
            <span className="ugv-section-count">{groupMembers.length - 1}</span>
          </div>
          {groupMembers.length > 0 ? (
            <div className="ugv-members-grid">
              {groupMembers.map((member) => {
                if (member.role === "teacher") return;
                return (
                  <MemberCardV2
                    key={member.id}
                    member={member}
                    onClick={(id) => navigate(`/users/${id}`)}
                  />
                );
              })}
            </div>
          ) : (
            <p className="ugv-empty">No hay compañeros en este grupo aún.</p>
          )}
        </div>

        <div className="ugv-section">
          <div className="ugv-section-header">
            <h2 className="ugv-section-title">Cursos del grupo</h2>
            <span className="ugv-section-count">{groupCourses.length}</span>
          </div>
          {groupCourses.length > 0 ? (
            <div className="ugv-courses-grid">
              {groupCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  url={`/courses/${course.id}/presentation`}
                />
              ))}
            </div>
          ) : (
            <p className="ugv-empty">No hay cursos asignados aún.</p>
          )}
        </div>
      </div>
    </section>
  );
}
