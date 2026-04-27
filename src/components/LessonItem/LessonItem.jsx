import "./LessonItem.css";

export function LessonItem({ lesson, onAdd, onPreview, isAdded = false, isInCurriculum }) {
  return (
    <div className={`lessonItem${onPreview ? " lessonItem--previewable" : ""}`}>
      <div
        className="lessonItem-info-container"
        onClick={onPreview ?? undefined}
        role={onPreview ? "button" : undefined}
        tabIndex={onPreview ? 0 : undefined}
        onKeyDown={onPreview ? (e) => e.key === "Enter" && onPreview() : undefined}
      >
        <span className={`lessonItem-chip lessonItem-chip--${lesson.category}`}>
          {lesson.category}
        </span>
        <span className="lessonItem-info-title">
          {lesson.lessonContent.title}
        </span>
        {onPreview && <span className="lessonItem-preview-hint">Vista previa</span>}
      </div>
      {!isInCurriculum && (
        <button
          className="lessonItem-add-btn"
          onClick={(e) => { e.stopPropagation(); onAdd(); }}
          disabled={isAdded}
        >
          {isAdded ? "✓" : "+"}
        </button>
      )}
    </div>
  );
}
