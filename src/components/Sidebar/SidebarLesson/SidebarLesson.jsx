import "./SidebarLesson.css";

const CATEGORY_LABELS = {
  lecture: "Lectura",
  video: "Video",
  quiz: "Quiz",
  resource: "Recurso",
  interactive: "Interactivo",
};

export function SidebarLesson({ lesson, onSelect, isActive, isCompleted }) {
  return (
    <div
      className={`sidebarLesson${isActive ? " active" : ""}${isCompleted ? " completed" : ""}`}
      onClick={() => onSelect(lesson)}
    >
      <span className="lesson-category-badge">
        {CATEGORY_LABELS[lesson.category] ?? lesson.category}
      </span>
      <span className="sidebar-lesson-title">{lesson.lessonContent.title}</span>
      {isCompleted && <span className="sidebar-checkmark">✓</span>}
    </div>
  );
}
