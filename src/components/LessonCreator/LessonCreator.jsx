import "./LessonCreator.css";
import InfoField from "../InfoField/InfoField";
import { LectureEditor } from "../../components/LectureEditor/LectureEditor.jsx";
import { useLessonCreator } from "../../hooks/useLessonCreator";
import { QuizEditor } from "../QuizEditor/QuizEditor";

export function LessonCreator({ onCreated, initialData }) {
  const {
    lessonTitle,
    handleSetLessonTitle,
    category,
    rawContent,
    setRawContent,
    loading,
    error,
    handleChangeCategory,
    handleCreateLesson,
  } = useLessonCreator(onCreated, initialData);

  function handleSubmit(e) {
    e.preventDefault();
    if (
      category === "quiz" &&
      rawContent.length === 1 &&
      rawContent[0].statement === ""
    ) {
      return;
    }
    handleCreateLesson();
  }

  return (
    <form className="lessonCreator-form" onSubmit={handleSubmit}>
      <InfoField
        label={"Título de la lección"}
        inputType={"text"}
        name={"lessonTitle"}
        id={"lTitle"}
        value={lessonTitle}
        onBlur={null}
        error={error?.lessonTitle}
        onChange={handleSetLessonTitle}
      />
      <select
        className="lessonCreator-category-selector"
        value={category}
        onChange={handleChangeCategory}
      >
        <option value="lecture">Lectura</option>
        <option value="video">Video</option>
        <option value="quiz">Quiz</option>
      </select>

      {/* TODO: campo de contenido según category */}
      <div className="lessonCreator-content-area">
        {category === "lecture" && (
          <LectureEditor blocks={rawContent} onChange={setRawContent} />
        )}

        {category === "video" && (
          <input
            type="url"
            value={rawContent}
            onChange={(e) => setRawContent(e.target.value)}
            placeholder="https://www.youtube.com/embed/..."
          />
        )}

        {category === "quiz" && (
          <QuizEditor questions={rawContent} onChange={setRawContent} />
        )}
      </div>
      <div className="lessonCreator-footer">
        <button
          type="submit"
          className="lessonCreator-create-lesson-btn"
          disabled={loading}
        >
          {loading
            ? initialData
              ? "Guardando..."
              : "Creando..."
            : initialData
              ? "Guardar cambios"
              : "Crear lección"}
        </button>
        {error?.general && (
          <p className="lessonCreator-error">{error.general}</p>
        )}
      </div>
    </form>
  );
}
