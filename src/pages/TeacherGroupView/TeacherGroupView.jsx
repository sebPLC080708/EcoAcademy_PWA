import "./TeacherGroupView.css";
import { useLoaderData, useNavigate } from "react-router";
import { useGroupForm } from "../../hooks/useGroupForm";
import { MemberCard } from "../../components/MemberCard/MemberCard";

function ProgressBar({ progress }) {
  return (
    <div className="tgv-progress-track">
      <div className="tgv-progress-fill" style={{ width: `${progress}%` }} />
    </div>
  );
}

export function TeacherGroupView() {
  const { group, students, members } = useLoaderData();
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
  const navigate = useNavigate();

  const courseNames =
    students.length > 0
      ? students[0].enrollments.map((e) => e.courseTitle)
      : [];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="tgv-hero">
        <div className="tgv-hero-text">
          <button className="tgv-back-btn" onClick={() => navigate("/teacher")}>
            ← Volver a mis grupos
          </button>
          <span className="tgv-label">Administración del grupo</span>
          <h1 className="tgv-group-name">{group.name}</h1>
        </div>
        <div className="tgv-stats">
          <div className="tgv-stat-card">
            <span className="tgv-stat-number">{members.length}</span>
            <span className="tgv-stat-label">Alumnos</span>
          </div>
          <div className="tgv-stat-card">
            <span className="tgv-stat-number">{courseNames.length}</span>
            <span className="tgv-stat-label">Cursos</span>
          </div>
        </div>
      </section>

      {/* ── Member management ────────────────────────────────────── */}
      <section className="tgv-management-section">
        <div className="tgv-section-header">
          <h2 className="tgv-section-title">
            {members.length > 0
              ? `${members.length} alumno${members.length !== 1 ? "s" : ""} en el grupo`
              : "Sin alumnos aún"}
          </h2>
          <div className="tgv-action-btns">
            <button
              className="tgv-btn tgv-btn--primary"
              onClick={() => setShowUserForm(!showUserForm)}
            >
              {showUserForm ? "Cancelar" : "+ Agregar alumno"}
            </button>
            <button
              className="tgv-btn tgv-btn--secondary"
              onClick={() =>
                navigate(`/teacher/groups/${group.id}/assign-course`)
              }
            >
              + Asignar curso
            </button>
          </div>
        </div>

        {showUserForm && (
          <form
            className="tgv-form"
            onSubmit={(e) => handleAddUser(e, () => navigate(0))}
          >
            <input
              className="tgv-form-input"
              type="text"
              placeholder="Correo electrónico del alumno"
              value={newEmail}
              name="email"
              onChange={(e) => setNewEmail(e.target.value)}
            />
            {formError && <p className="tgv-form-error">{formError}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="tgv-btn tgv-btn--primary"
            >
              {isLoading ? "Agregando..." : "Agregar alumno"}
            </button>
          </form>
        )}

        {members.length > 0 ? (
          <div className="tgv-members-grid">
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
          <div className="tgv-members-empty">
            <p>Agrega alumnos para comenzar.</p>
          </div>
        )}
      </section>

      {/* ── Progress table ────────────────────────────────────────── */}
      <section className="tgv-progress-section">
        <h2 className="tgv-section-title">Progreso del grupo</h2>

        {students.length === 0 ? (
          <p className="tgv-empty-text">
            No hay alumnos en este grupo todavía.
          </p>
        ) : courseNames.length === 0 ? (
          <p className="tgv-empty-text">
            No hay cursos asignados a este grupo todavía.
          </p>
        ) : (
          <div className="tgv-table-wrapper">
            <table className="tgv-table">
              <thead>
                <tr>
                  <th className="tgv-th tgv-th--student">Alumno</th>
                  {courseNames.map((name) => (
                    <th key={name} className="tgv-th tgv-th--course">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="tgv-row">
                    <td className="tgv-td tgv-td--student">
                      <div className="tgv-student-info">
                        {student.profile_img ? (
                          <img
                            src={student.profile_img}
                            alt={student.name}
                            className="tgv-avatar"
                          />
                        ) : (
                          <div className="tgv-avatar-placeholder">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="tgv-student-name">{student.name}</div>
                          <div className="tgv-student-email">
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    {student.enrollments.map((enrollment) => (
                      <td
                        key={enrollment.courseId}
                        className="tgv-td tgv-td--progress"
                      >
                        <ProgressBar progress={enrollment.progress} />
                        <div className="tgv-progress-labels">
                          <span className="tgv-progress-pct">
                            {enrollment.progress}%
                          </span>
                          {enrollment.completed && (
                            <span className="tgv-badge-complete">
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
