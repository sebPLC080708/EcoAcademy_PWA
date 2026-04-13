import "./TeacherGroupView.css";
import { useLoaderData, useNavigate } from "react-router";

function ProgressBar({ progress }) {
  return (
    <div className="tgv-progress-bar-container">
      <div
        className="tgv-progress-bar-fill"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function TeacherGroupView() {
  const { group, students } = useLoaderData();
  const navigate = useNavigate();

  // Collect unique course names from the first student (all students share the same courses)
  const courseNames =
    students.length > 0
      ? students[0].enrollments.map((e) => e.courseTitle)
      : [];

  return (
    <>
      <section className="tgv-hero">
        <div className="tgv-hero-text">
          <button className="tgv-back-btn" onClick={() => navigate("/teacher")}>
            ← Volver a mis grupos
          </button>
          <span className="tgv-label">Seguimiento de alumnos</span>
          <h1 className="tgv-group-name">{group.name}</h1>
        </div>
        <div className="tgv-stats">
          <div className="tgv-stat-card">
            <span className="tgv-stat-number">{students.length}</span>
            <span className="tgv-stat-label">Alumnos</span>
          </div>
          <div className="tgv-stat-card">
            <span className="tgv-stat-number">{courseNames.length}</span>
            <span className="tgv-stat-label">Cursos</span>
          </div>
        </div>
      </section>

      <section className="tgv-content">
        {students.length === 0 ? (
          <p className="tgv-empty">
            No hay alumnos en este grupo todavía.
          </p>
        ) : courseNames.length === 0 ? (
          <p className="tgv-empty">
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
                          <div className="tgv-student-email">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    {student.enrollments.map((enrollment) => (
                      <td key={enrollment.courseId} className="tgv-td tgv-td--progress">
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
