import { useLoaderData, useNavigate } from "react-router";
import { enrollInCourse } from "../../api/enrollments";
import "./CoursePresentation.css";

const LEVEL_LABEL = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

const LESSON_ICON = {
  lecture: "📖",
  video: "🎬",
  quiz: "📝",
  resource: "📎",
  interactive: "🧩",
};

const LESSON_TYPE_LABEL = {
  lecture: "Lectura",
  video: "Video",
  quiz: "Evaluación",
  resource: "Recurso",
  interactive: "Interactivo",
};

export function CoursePresentation() {
  const { course, lessons, enrolled } = useLoaderData();
  const navigate = useNavigate();

  const objectives = Array.isArray(course.objectives) ? course.objectives : [];
  const requirements = Array.isArray(course.requirements)
    ? course.requirements
    : [];
  const targetAudience = Array.isArray(course.targetAudience)
    ? course.targetAudience
    : [];

  const lessonCount = lessons?.length ?? 0;
  const isEnrolled = enrolled?.enrollmentStatus;

  async function handleEnroll() {
    if (!isEnrolled) await enrollInCourse(course.id);
    navigate(`/courses/${course.id}`);
  }

  return (
    <section className="cp-shell">
      {/* ── HERO ─────────────────────────────────────────────── */}
      <div className="cp-hero">
        <div className="cp-hero-inner">
          <div className="cp-hero-text">
            {course.category && (
              <span className="cp-hero-eyebrow">
                {course.category.toUpperCase()}
              </span>
            )}
            <h1 className="cp-hero-title">{course.title}</h1>
            <p className="cp-hero-description">{course.description}</p>

            <div className="cp-hero-meta">
              <span className="cp-hero-meta-item">
                <strong>{LEVEL_LABEL[course.level] ?? course.level}</strong>
                <span>Nivel</span>
              </span>
              <span className="cp-hero-meta-divider" />
              <span className="cp-hero-meta-item">
                <strong>{lessonCount}</strong>
                <span>{lessonCount === 1 ? "Lección" : "Lecciones"}</span>
              </span>
              {course.hours > 0 && (
                <>
                  <span className="cp-hero-meta-divider" />
                  <span className="cp-hero-meta-item">
                    <strong>~{course.hours}h</strong>
                    <span>Estimado</span>
                  </span>
                </>
              )}
            </div>

            {course.author && (
              <p className="cp-hero-author">
                Impartido por <strong>{course.author}</strong>
              </p>
            )}
          </div>

          <aside className="cp-hero-card">
            {course.imageUrl && (
              <div className="cp-hero-card-image">
                <img src={course.imageUrl} alt={course.title} />
              </div>
            )}
            <div className="cp-hero-card-body">
              <button
                className="cp-enroll-btn"
                onClick={handleEnroll}
                type="button"
              >
                {isEnrolled ? "Continuar el curso" : "Inscribirse al curso"}
              </button>
              <ul className="cp-hero-card-features">
                <li>✓ Acceso completo a {lessonCount} lecciones</li>
                <li>✓ Aprende a tu propio ritmo</li>
                <li>✓ Certificado de finalización</li>
                <li>✓ Acceso desde cualquier dispositivo</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* ── LO QUE APRENDERÁS ─────────────────────────────────── */}
      {objectives.length > 0 && (
        <div className="cp-section">
          <div className="cp-section-inner">
            <h2 className="cp-section-title">Lo que aprenderás</h2>
            <ul className="cp-objectives-grid">
              {objectives.map((obj, i) => (
                <li key={i} className="cp-objective-item">
                  <span className="cp-objective-check" aria-hidden="true">
                    ✓
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ── CONTENIDO DEL CURSO ──────────────────────────────── */}
      {lessons && lessons.length > 0 && (
        <div className="cp-section cp-section--alt">
          <div className="cp-section-inner">
            <h2 className="cp-section-title">Contenido del curso</h2>
            <p className="cp-section-subtitle">
              {lessonCount} {lessonCount === 1 ? "lección" : "lecciones"} • Vista
              general del temario
            </p>
            <ol className="cp-lessons-list">
              {lessons.map((lesson, i) => (
                <li key={lesson.id} className="cp-lesson-row">
                  <span className="cp-lesson-order">{i + 1}</span>
                  <span className="cp-lesson-icon" aria-hidden="true">
                    {LESSON_ICON[lesson.category] ?? "•"}
                  </span>
                  <div className="cp-lesson-body">
                    <p className="cp-lesson-title">
                      {lesson.lessonContent?.title ??
                        `Lección ${lesson.numericOrder ?? i + 1}`}
                    </p>
                    <span className="cp-lesson-type">
                      {LESSON_TYPE_LABEL[lesson.category] ?? lesson.category}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* ── REQUISITOS Y AUDIENCIA ─────────────────────────────── */}
      {(requirements.length > 0 || targetAudience.length > 0) && (
        <div className="cp-section">
          <div className="cp-section-inner cp-two-col">
            {requirements.length > 0 && (
              <div>
                <h2 className="cp-section-title">Requisitos previos</h2>
                <ul className="cp-bullet-list">
                  {requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {targetAudience.length > 0 && (
              <div>
                <h2 className="cp-section-title">¿Para quién es este curso?</h2>
                <ul className="cp-bullet-list">
                  {targetAudience.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── DESCRIPCIÓN COMPLETA ─────────────────────────────── */}
      {course.description && course.description.length > 200 && (
        <div className="cp-section cp-section--alt">
          <div className="cp-section-inner">
            <h2 className="cp-section-title">Acerca de este curso</h2>
            <p className="cp-long-description">{course.description}</p>
          </div>
        </div>
      )}
    </section>
  );
}
