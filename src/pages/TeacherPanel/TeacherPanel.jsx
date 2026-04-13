import "./TeacherPanel.css";
import { useLoaderData, useNavigate } from "react-router";

export function TeacherPanel() {
  const data = useLoaderData();
  const navigate = useNavigate();

  const groups = data?.groups ?? [];

  if (!data) {
    return (
      <div className="teacher-empty">
        <p>No estás vinculado a ninguna organización todavía.</p>
      </div>
    );
  }

  const totalStudents = groups.reduce(
    (acc, g) => acc + (g.total_members ?? 0),
    0,
  );

  return (
    <>
      <section className="teacher-hero">
        <div className="teacher-hero-text">
          <span className="teacher-label">Panel del docente</span>
          <h1 className="teacher-title">Mis grupos</h1>
        </div>
        <div className="teacher-stats">
          <div className="teacher-stat-card">
            <span className="teacher-stat-number">{groups.length}</span>
            <span className="teacher-stat-label">Grupos</span>
          </div>
          <div className="teacher-stat-card">
            <span className="teacher-stat-number">{totalStudents}</span>
            <span className="teacher-stat-label">Alumnos</span>
          </div>
        </div>
      </section>

      <section className="teacher-groups-section">
        <h2 className="teacher-groups-title">Grupos activos</h2>

        {groups.length === 0 ? (
          <p className="teacher-no-groups">
            No hay grupos en tu organización todavía.
          </p>
        ) : (
          <div className="teacher-groups-grid">
            {groups.map((group) => (
              <div
                key={group.id}
                className="teacher-group-card"
                onClick={() => navigate(`/teacher/groups/${group.id}`)}
              >
                <div className="teacher-group-name">{group.name}</div>
                <div className="teacher-group-meta">
                  <span className="teacher-group-count">
                    {group.total_members ?? 0} alumno
                    {group.total_members !== 1 ? "s" : ""}
                  </span>
                  <span className="teacher-group-action">Ver progreso →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
