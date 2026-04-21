import "./GroupManager.css";
import { useLoaderData, useNavigate } from "react-router";
import { useGroupForm } from "../../hooks/useGroupForm";
import { MemberCard } from "../../components/MemberCard/MemberCard";
import { useAuth } from "../../hooks/useAuth";

function ProgressBar({ progress }) {
  return (
    <div className="gm-progress-track">
      <div className="gm-progress-fill" style={{ width: `${progress}%` }} />
    </div>
  );
}

export function GroupManager() {
  const { group, members, students } = useLoaderData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    showUserForm,
    setShowUserForm,
    handleAddUser,
    handleKickUser,
    newEmail,
    setNewEmail,
    formError,
    isLoading,
  } = useGroupForm(group.id);

  const backPath = user?.role === "admin" ? "/admin" : "/teacher";

  const courseNames =
    students.length > 0
      ? students[0].enrollments.map((e) => e.courseTitle)
      : [];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="gm-hero">
        <div className="gm-hero-text">
          <button className="gm-back-btn" onClick={() => navigate(backPath)}>
            ← Volver al panel
          </button>
          <span className="gm-label">Administración del grupo</span>
          <h1 className="gm-group-name">{group.name}</h1>
        </div>
        <div className="gm-stats">
          <div className="gm-stat-card">
            <span className="gm-stat-number">{members.length}</span>
            <span className="gm-stat-label">Alumnos</span>
          </div>
          <div className="gm-stat-card">
            <span className="gm-stat-number">{courseNames.length}</span>
            <span className="gm-stat-label">Cursos</span>
          </div>
        </div>
      </section>

      {/* ── Member management ────────────────────────────────────── */}
      <section className="gm-management-section">
        <div className="gm-section-header">
          <h2 className="gm-section-title">
            {members.length > 0
              ? `${members.length} alumno${members.length !== 1 ? "s" : ""} en el grupo`
              : "Sin alumnos aún"}
          </h2>
          <div className="gm-action-btns">
            <button
              className="gm-btn gm-btn--primary"
              onClick={() => setShowUserForm(!showUserForm)}
            >
              {showUserForm ? "Cancelar" : "+ Agregar alumno"}
            </button>
            <button
              className="gm-btn gm-btn--secondary"
              onClick={() => navigate(`/groups/${group.id}/assign-course`)}
            >
              + Asignar curso
            </button>
          </div>
        </div>

        {showUserForm && (
          <form
            className="gm-form"
            onSubmit={(e) => handleAddUser(e, () => navigate(0))}
          >
            <input
              className="gm-form-input"
              type="text"
              placeholder="Correo electrónico del alumno"
              value={newEmail}
              name="email"
              onChange={(e) => setNewEmail(e.target.value)}
            />
            {formError && <p className="gm-form-error">{formError}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="gm-btn gm-btn--primary"
            >
              {isLoading ? "Agregando..." : "Agregar alumno"}
            </button>
          </form>
        )}

        {members.length > 0 ? (
          <div className="gm-members-grid">
            {members.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                onClick={() =>
                  handleKickUser(() => navigate(0), group.id, member.id)
                }
              />
            ))}
          </div>
        ) : (
          <div className="gm-members-empty">
            <p>Agrega alumnos para comenzar.</p>
          </div>
        )}
      </section>

      {/* ── Progress table ────────────────────────────────────────── */}
      <section className="gm-progress-section">
        <h2 className="gm-section-title">Progreso del grupo</h2>

        {students.length === 0 ? (
          <p className="gm-empty-text">No hay alumnos en este grupo todavía.</p>
        ) : courseNames.length === 0 ? (
          <p className="gm-empty-text">
            No hay cursos asignados a este grupo todavía.
          </p>
        ) : (
          <div className="gm-table-wrapper">
            <table className="gm-table">
              <thead>
                <tr>
                  <th className="gm-th gm-th--student">Alumno</th>
                  {courseNames.map((name) => (
                    <th key={name} className="gm-th gm-th--course">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="gm-row">
                    <td className="gm-td gm-td--student">
                      <div className="gm-student-info">
                        {student.profile_img ? (
                          <img
                            src={student.profile_img}
                            alt={student.name}
                            className="gm-avatar"
                          />
                        ) : (
                          <div className="gm-avatar-placeholder">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="gm-student-name">{student.name}</div>
                          <div className="gm-student-email">
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    {student.enrollments.map((enrollment) => (
                      <td
                        key={enrollment.courseId}
                        className="gm-td gm-td--progress"
                      >
                        <ProgressBar progress={enrollment.progress} />
                        <div className="gm-progress-labels">
                          <span className="gm-progress-pct">
                            {enrollment.progress}%
                          </span>
                          {enrollment.completed && (
                            <span className="gm-badge-complete">
                              Completado
                            </span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
