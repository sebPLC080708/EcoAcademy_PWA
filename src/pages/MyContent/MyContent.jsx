import "./MyContent.css";
import { useLoaderData, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useMyContent } from "../../hooks/useMyContent";
import { LessonPreview } from "../../components/LessonPreview/LessonPreview";

const LEVEL_LABELS = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

const CATEGORY_LABELS = {
  lecture: "Lectura",
  video: "Video",
  quiz: "Quiz",
  resource: "Recurso",
  interactive: "Interactivo",
};

export function MyContent() {
  const { loaderCourses, loaderLessons } = useLoaderData();
  const {
    courses,
    handleTogglePublish,
    overlay,
    currentLesson,
    handleShowLessonPreview,
    handleClosePreview,
    handleDeleteLesson,
    handleEditLesson,
    handleEditCourse,
    deleteConfirm,
    handleDeleteCourseRequest,
    handleCancelDeleteCourse,
    handleConfirmDeleteCourse,
  } = useMyContent(loaderCourses, loaderLessons);
  const { user } = useAuth();
  const navigate = useNavigate();

  const backPath = user?.role === "admin" ? "/admin" : "/teacher";
  const publishedCount = courses.filter((c) => c.isPublished).length;
  const confirmCourse = courses.find((c) => c.id === deleteConfirm);

  return (
    <>
      <div className="mc-page">
        {/* ─── Hero ─── */}
        <div className="mc-hero">
          <div className="mc-hero-inner">
            <button className="mc-back-btn" onClick={() => navigate(backPath)}>
              ← Volver al panel
            </button>
            <h1 className="mc-hero-title">Mis contenidos</h1>
            <p className="mc-hero-subtitle">
              Administra los cursos y lecciones que has creado
            </p>
          </div>
          <div className="mc-stats">
            <div className="mc-stat-card">
              <span className="mc-stat-number">{courses.length}</span>
              <span className="mc-stat-label">Cursos</span>
            </div>
            <div className="mc-stat-card mc-stat-card--published">
              <span className="mc-stat-number">{publishedCount}</span>
              <span className="mc-stat-label">Publicados</span>
            </div>
            <div className="mc-stat-card">
              <span className="mc-stat-number">{loaderLessons.length}</span>
              <span className="mc-stat-label">Lecciones</span>
            </div>
          </div>
        </div>

        <div className="mc-body">
          {/* ─── Sección de cursos ─── */}
          <section className="mc-section">
            <div className="mc-section-header">
              <h2 className="mc-section-title">Mis cursos</h2>
              <button
                className="mc-cta-btn"
                onClick={() => navigate("/courses/new")}
              >
                + Nuevo curso
              </button>
            </div>

            {courses.length === 0 ? (
              <div className="mc-empty">
                <span className="mc-empty-icon">📚</span>
                <p>Aún no has creado ningún curso.</p>
                <button
                  className="mc-cta-btn"
                  onClick={() => navigate("/courses/new")}
                >
                  Crear mi primer curso
                </button>
              </div>
            ) : (
              <div className="mc-courses-grid">
                {courses.map((course) => (
                  <div key={course.id} className="mc-course-card">
                    <div
                      className="mc-course-card-body"
                      onClick={() =>
                        navigate(`/courses/${course.id}/presentation`)
                      }
                    >
                      <div className="mc-course-meta">
                        <span
                          className={`mc-level-chip mc-level-chip--${course.level}`}
                        >
                          {LEVEL_LABELS[course.level] ?? course.level}
                        </span>
                        {course.category && (
                          <span className="mc-category-chip">
                            {course.category}
                          </span>
                        )}
                      </div>
                      <h3 className="mc-course-title">{course.title}</h3>
                      {course.description && (
                        <p className="mc-course-description">
                          {course.description}
                        </p>
                      )}
                      <div className="mc-course-footer">
                        <span className="mc-lesson-count">
                          {course.totalLessons}{" "}
                          {course.totalLessons === 1 ? "lección" : "lecciones"}
                        </span>
                        {course.hours && (
                          <span className="mc-hours">{course.hours}h</span>
                        )}
                      </div>
                    </div>
                    <div className="mc-course-card-actions">
                      <span
                        className={`mc-status-badge ${course.isPublished ? "mc-status-badge--published" : "mc-status-badge--draft"}`}
                      >
                        {course.isPublished ? "Publicado" : "Borrador"}
                      </span>
                      <div className="mc-course-card-btns">
                        <button
                          className={`mc-publish-btn ${course.isPublished ? "mc-publish-btn--unpublish" : "mc-publish-btn--publish"}`}
                          onClick={() => handleTogglePublish(course.id)}
                        >
                          {course.isPublished ? "Despublicar" : "Publicar"}
                        </button>
                        <button
                          className="mc-modify-btn"
                          onClick={() => handleEditCourse(course.id)}
                        >
                          Editar
                        </button>
                        <button
                          className="mc-course-delete-btn"
                          onClick={() => handleDeleteCourseRequest(course.id)}
                        >
                          Borrar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ─── Sección de lecciones ─── */}
          <section className="mc-section">
            <div className="mc-section-header">
              <h2 className="mc-section-title">Mis lecciones</h2>
              <button
                className="mc-cta-btn"
                onClick={() => navigate("/lessons/new")}
              >
                + Nueva lección
              </button>
            </div>

            {loaderLessons.length === 0 ? (
              <div className="mc-empty">
                <span className="mc-empty-icon">✏️</span>
                <p>Aún no has creado ninguna lección.</p>
                <button
                  className="mc-cta-btn"
                  onClick={() => navigate("/lessons/new")}
                >
                  Crear mi primera lección
                </button>
              </div>
            ) : (
              <div className="mc-lessons-list">
                {loaderLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="mc-lesson-row"
                    onClick={() => handleShowLessonPreview(lesson)}
                  >
                    <span
                      className={`mc-lesson-chip mc-lesson-chip--${lesson.category}`}
                    >
                      {CATEGORY_LABELS[lesson.category] ?? lesson.category}
                    </span>
                    <span className="mc-lesson-title">
                      {lesson.lessonContent?.title ?? "Sin título"}
                    </span>
                    <button
                      className="mc-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteLesson(lesson.id);
                      }}
                    >
                      Borrar
                    </button>
                    <button
                      className="mc-update-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditLesson(lesson);
                      }}
                    >
                      Modificar
                    </button>
                    <span className="mc-lesson-date">
                      {new Date(lesson.created_at).toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {overlay && (
        <LessonPreview lesson={currentLesson} onClose={handleClosePreview} />
      )}

      {deleteConfirm !== null && (
        <div className="mc-delete-overlay" onClick={handleCancelDeleteCourse}>
          <div
            className="mc-delete-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mc-delete-dialog-title">¿Borrar curso?</h3>
            <p className="mc-delete-dialog-body">
              ¿Estás seguro de que quieres borrar{" "}
              <strong>{confirmCourse?.title}</strong>? Esta acción no se puede
              deshacer.
            </p>
            <div className="mc-delete-dialog-actions">
              <button
                className="mc-delete-dialog-cancel"
                onClick={handleCancelDeleteCourse}
              >
                Cancelar
              </button>
              <button
                className="mc-delete-dialog-confirm"
                onClick={handleConfirmDeleteCourse}
              >
                Sí, borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
