import "./LessonsForm.css";
import { LessonCreator } from "../../components/LessonCreator/LessonCreator.jsx";
import { LessonItem } from "../../components/LessonItem/LessonItem.jsx";
import { useLoaderData } from "react-router";
import { useLessonsForm } from "../../hooks/useLessonsForm.js";
import { useNavigate } from "react-router";

export function LessonsForm() {
  const { lessons: loaderLessons } = useLoaderData();
  const { lessons, handleLessonCreated } = useLessonsForm(loaderLessons);
  const navigate = useNavigate();

  return (
    <div className="lf-layout">
      <section className="lf-sidebar">
        <div className="lf-sidebar-header">
          <p className="lf-sidebar-label">Biblioteca de lecciones</p>
          <h2 className="lf-sidebar-title">Nueva lección</h2>
        </div>
        <div className="lf-sidebar-body">
          <LessonCreator onCreated={handleLessonCreated} />
        </div>
      </section>

      <section className="lf-content">
        <div className="lf-content-header">
          <div>
            <h3 className="lf-content-title">Tus lecciones</h3>
            <span className="lf-count">{lessons.length} lecciones creadas</span>
          </div>
          <button
            className="lf-goto-btn"
            onClick={() => navigate("/courses/new")}
          >
            Ir al constructor →
          </button>
        </div>

        {lessons.length === 0 ? (
          <div className="lf-empty">
            <p>
              Aún no tienes lecciones. Crea tu primera lección con el
              formulario.
            </p>
          </div>
        ) : (
          <div className="lf-lesson-list">
            {lessons.map((lesson) => (
              <LessonItem
                key={lesson.id}
                lesson={lesson}
                isInCurriculum={true}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
