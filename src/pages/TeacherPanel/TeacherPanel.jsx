import "./TeacherPanel.css";
import { useAdminForm } from "../../hooks/useAdminForm";
import { useLoaderData, useNavigate } from "react-router";

export function TeacherPanel() {
  const data = useLoaderData();
  const navigate = useNavigate();
  const { showForm, handleCreateGroup, setGroupName, groupName, setShowForm } =
    useAdminForm();

  if (!data) {
    return (
      <div className="tp-empty">
        <p>No estás vinculado a ninguna organización todavía.</p>
      </div>
    );
  }

  const groups = data.groups ?? [];
  const totalStudents = groups.reduce(
    (acc, g) => acc + (g.total_members ?? 0),
    0,
  );

  return (
    <>
      <section className="tp-hero">
        <div className="tp-hero-text">
          <span className="tp-label">Panel del docente</span>
          <h1 className="tp-title">Mis grupos</h1>
        </div>
        <div className="tp-stats">
          <div className="tp-stat-card">
            <span className="tp-stat-number">{groups.length}</span>
            <span className="tp-stat-label">Grupos</span>
          </div>
          <div className="tp-stat-card">
            <span className="tp-stat-number">{totalStudents}</span>
            <span className="tp-stat-label">Alumnos</span>
          </div>
        </div>
      </section>

      <section className="tp-groups-section">
        <div className="tp-groups-header">
          <h2 className="tp-groups-title">Grupos activos</h2>
          <button
            className="tp-create-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancelar" : "+ Nuevo grupo"}
          </button>
        </div>

        {showForm && (
          <form className="tp-group-form" onSubmit={handleCreateGroup}>
            <input
              className="tp-group-input"
              type="text"
              placeholder="Nombre del grupo (ej: 6°A Ciencias Ambientales)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            <button className="tp-form-submit" type="submit">
              Crear grupo
            </button>
          </form>
        )}

        {groups.length === 0 ? (
          <p className="tp-no-groups">Aún no has creado ningún grupo.</p>
        ) : (
          <div className="tp-groups-grid">
            {groups.map((group) => (
              <div
                key={group.id}
                className="tp-group-card"
                onClick={() => navigate(`/teacher/groups/${group.id}`)}
              >
                <div className="tp-group-name">{group.name}</div>
                <div className="tp-group-meta">
                  <span className="tp-group-count">
                    {group.total_members ?? 0} alumno
                    {group.total_members !== 1 ? "s" : ""}
                  </span>
                  <span className="tp-group-action">Administrar →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
