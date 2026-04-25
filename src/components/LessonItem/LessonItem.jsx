import "./LessonItem.css";

export function LessonItem({ lesson, onAdd, isAdded = false, isInCurriculum }) {
  return (
    <div className="lessonItem">
      <div className="lessonItem-info-container">
        <span className={`lessonItem-chip lessonItem-chip--${lesson.category}`}>
          {lesson.category}
        </span>
        <span className="lessonItem-info-title">
          {lesson.lessonContent.title}
        </span>
      </div>
      {!isInCurriculum ? (
        <button
          className="lessonItem-add-btn"
          onClick={() => onAdd()}
          disabled={isAdded}
        >
          {isAdded ? "✓" : "+"}
        </button>
      ) : null}
    </div>
  );
}
