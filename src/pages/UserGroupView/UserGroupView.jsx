import "./UserGroupView.css";
import { useLoaderData, useNavigate } from "react-router";
import { MemberCardV2 } from "../../components/MemberCardV2/MemberCardV2";
import CourseCard from "../../components/CourseCard/CourseCard";

function TeacherCard({ teacher }) {
  const initials = teacher.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="ugv-teacher-card">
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
    </div>
  );
}

export function UserGroupView() {
  const { group, groupMembers, groupCourses, teacher } = useLoaderData();
  const navigate = useNavigate();

  if (!group) {
    return (
      <section className="ugv-main">
        <div className="ugv-no-group">
          <h2>No perteneces a ningún grupo</h2>
          <p>Contacta a tu docente para que te agregue a un grupo.</p>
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
            <strong>{groupMembers.length}</strong>
            <span>
              {groupMembers.length === 1 ? "compañero" : "compañeros"}
            </span>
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
              <TeacherCard teacher={teacher} />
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
