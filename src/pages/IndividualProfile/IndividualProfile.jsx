import "./IndividualProfile.css";
import { useLoaderData, useNavigate } from "react-router";
import CourseCard from "../../components/CourseCard/CourseCard";
import { useAuth } from "../../hooks/useAuth";

const ROLE_LABEL = {
  student: "Estudiante",
  teacher: "Docente",
  admin: "Administrador",
};

export function IndividualProfile() {
  const { user, courses } = useLoaderData();
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const isOwnProfile = authUser?.id === user.id;

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const roleLabel = ROLE_LABEL[user.role] ?? "Usuario";

  return (
    <section className="ip-main">
      <div className="ip-hero">
        <div className="ip-hero-inner">
          <div className="ip-hero-text">
            <p className="ip-role-label">{roleLabel}</p>
            <h1 className="ip-name">{user.name}</h1>
            {user.school && <p className="ip-school">{user.school}</p>}
            {isOwnProfile && (
              <button
                type="button"
                className="ip-edit-btn"
                onClick={() => navigate("/profile")}
              >
                Editar perfil
              </button>
            )}
          </div>

          <div className="ip-avatar-card">
            {user.profileImg ? (
              <img
                src={user.profileImg}
                alt={user.name}
                className="ip-avatar-img"
              />
            ) : (
              <div className="ip-avatar-initials" aria-hidden="true">
                {initials}
              </div>
            )}
            {user.username && (
              <p className="ip-avatar-username">@{user.username}</p>
            )}
          </div>
        </div>
      </div>

      <div className="ip-body">
        <div className="ip-body-inner">
          <div className="ip-courses-header">
            <h2 className="ip-courses-label">Cursos en progreso</h2>
            {courses.length > 0 && (
              <span className="ip-courses-count">{courses.length}</span>
            )}
          </div>

          {courses.length > 0 ? (
            <div className="ip-courses-grid">
              {courses.map((course) => (
                <div key={course.id} className="ip-course-item">
                  <CourseCard
                    course={course}
                    url={`/courses/${course.id}/presentation`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="ip-empty">
              <p>{user.name.split(" ")[0]} no tiene cursos activos todavía.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
