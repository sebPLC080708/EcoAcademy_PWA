import "./SidebarLesson.css";

const CATEGORY_LABELS = {
  lecture: "Lectura",
  video: "Video",
  quiz: "Quiz",
  resource: "Recurso",
  interactive: "Interactivo",
};

export function SidebarLesson({ lesson, onSelect, isActive }) {
  return (
    <div
      className={`sidebarLesson ${isActive ? "active" : ""}`}
      onClick={() => onSelect(lesson)}
    >
      <span className="lesson-category-badge">
        {CATEGORY_LABELS[lesson.category] ?? lesson.category}
      </span>
      {lesson.lessonContent.title}
    </div>
  );
}
