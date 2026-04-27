import "./LessonPreview.css";
import { useEffect } from "react";
import { LessonContent } from "../LessonContent/LessonContent";

const CATEGORY_LABELS = {
  lecture: "Lectura",
  video: "Video",
  quiz: "Quiz",
  resource: "Recurso",
  interactive: "Interactivo",
};

export function LessonPreview({ lesson, onClose }) {
  // Cerrar con Escape
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Bloquear scroll del body mientras está abierto
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="lp-backdrop" onClick={onClose}>
      <div
        className="lp-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={lesson.lessonContent?.title ?? "Vista previa"}
      >
        <div className="lp-header">
          <div className="lp-header-meta">
            <span className={`lp-chip lp-chip--${lesson.category}`}>
              {CATEGORY_LABELS[lesson.category] ?? lesson.category}
            </span>
            <h2 className="lp-title">{lesson.lessonContent?.title}</h2>
          </div>
          <button
            className="lp-close-btn"
            onClick={onClose}
            aria-label="Cerrar vista previa"
          >
            ✕
          </button>
        </div>
        <div className="lp-body">
          <LessonContent lesson={lesson} onQuizFinished={() => undefined} />
        </div>
      </div>
    </div>
  );
}
