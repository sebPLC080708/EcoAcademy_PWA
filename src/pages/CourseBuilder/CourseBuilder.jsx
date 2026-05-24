import { useLoaderData, useNavigate } from "react-router";
import { LessonItem } from "../../components/LessonItem/LessonItem.jsx";
import { useCourseBuilder } from "../../hooks/useCourseBuilder";
import { LessonPreview } from "../../components/LessonPreview/LessonPreview.jsx";
import { ListEditor } from "../../components/ListEditor/ListEditor.jsx";
import "./CourseBuilder.css";
import InfoField from "../../components/InfoField/InfoField.jsx";

export function CourseBuilder() {
  const loaderData = useLoaderData();
  const { lessons } = loaderData;
  const initialCourse = loaderData.course ?? null;
  const initialCurriculum = loaderData.curriculum ?? null;
  const isEditing = !!initialCourse?.id;

  const {
    courseForm,
    curriculum,
    submitting,
    error,
    handleAddToCurriculum,
    handleMoveDown,
    handleMoveUp,
    handleDeleteFromCurriculum,
    handleSubmit,
    handleCourseFormChange,
    handleListAdd,
    handleListRemove,
    overlay,
    handleShowLessonPreview,
    handleClosePreview,
    currentLesson,
  } = useCourseBuilder({ initialCourse, initialCurriculum });
  const navigate = useNavigate();

  return (
    <>
      <div className="cb-layout">
        <section className="cb-sidebar">
          <div className="cb-sidebar-inner">
            <div className="cb-sidebar-header">
              {isEditing && (
                <button
                  type="button"
                  className="cb-back-btn"
                  onClick={() => navigate("/my-content")}
                >
                  ← Mis contenidos
                </button>
              )}
              <p className="cb-sidebar-label">Constructor de cursos</p>
              <h2 className="cb-sidebar-title">
                {isEditing ? "Modificar curso" : "Nuevo curso"}
              </h2>
            </div>
            <form className="cb-form" onSubmit={handleSubmit}>
              <InfoField
                label={"Titulo del curso"}
                inputType={"text"}
                name={"title"}
                id={"courseTitle"}
                value={courseForm.title}
                onChange={(e) =>
                  handleCourseFormChange("title", e.target.value)
                }
                onBlur={null}
              />
              <InfoField
                label={"Descripcion"}
                inputType={"text"}
                name={"description"}
                id={"courseDescription"}
                value={courseForm.description}
                onChange={(e) =>
                  handleCourseFormChange("description", e.target.value)
                }
                onBlur={null}
              />
              <InfoField
                label={"Autor"}
                inputType={"text"}
                name={"author"}
                id={"courseAuthor"}
                value={courseForm.author}
                onChange={(e) =>
                  handleCourseFormChange("author", e.target.value)
                }
                onBlur={null}
                disabled={true}
              />
              <InfoField
                label={"Duracion (horas)"}
                inputType={"number"}
                name={"hours"}
                id={"courseHours"}
                value={courseForm.hours}
                onChange={(e) =>
                  handleCourseFormChange("hours", e.target.value)
                }
                onBlur={null}
                min={1}
                max={100}
              />
              <label className="cb-field-label" htmlFor="courseLevel">
                Nivel
              </label>
              <select
                id="courseLevel"
                className="cb-select"
                value={courseForm.level}
                onChange={(e) =>
                  handleCourseFormChange("level", e.target.value)
                }
              >
                <option value="basico">Básico</option>
                <option value="intermedio">Intermedio</option>
                <option value="avanzado">Avanzado</option>
              </select>
              <InfoField
                label={"Categoria (tema)"}
                inputType={"text"}
                name={"category"}
                id={"courseCategory"}
                value={courseForm.category}
                onChange={(e) =>
                  handleCourseFormChange("category", e.target.value)
                }
                onBlur={null}
              />
              <InfoField
                label={"URL de imagen"}
                inputType={"url"}
                name={"image_url"}
                id={"courseImg"}
                value={courseForm.imageUrl}
                onChange={(e) =>
                  handleCourseFormChange("image_url", e.target.value)
                }
                onBlur={null}
              />

              <ListEditor
                label="Lo que aprenderás"
                placeholder="Ej: Identificar los ciclos del agua..."
                items={courseForm.objectives ?? []}
                onAdd={(v) => handleListAdd("objectives", v)}
                onRemove={(i) => handleListRemove("objectives", i)}
              />

              <ListEditor
                label="Requisitos previos"
                placeholder="Ej: Conocimientos básicos de ciencias..."
                items={courseForm.requirements ?? []}
                onAdd={(v) => handleListAdd("requirements", v)}
                onRemove={(i) => handleListRemove("requirements", i)}
              />

              <ListEditor
                label="¿Para quién es este curso?"
                placeholder="Ej: Estudiantes de bachillerato..."
                items={courseForm.target_audience ?? []}
                onAdd={(v) => handleListAdd("target_audience", v)}
                onRemove={(i) => handleListRemove("target_audience", i)}
              />

              <div className="cb-form-footer">
                {curriculum.length === 0 && (
                  <p className="cb-hint">
                    Agrega al menos una leccion al curriculum para guardar.
                  </p>
                )}
                {error && <p className="cb-form-error">{error}</p>}
                <button
                  type="submit"
                  className="cb-submit-btn"
                  disabled={submitting || curriculum.length === 0}
                >
                  {submitting ? "Guardando..." : "Guardar curso"}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="cb-content">
          <div className="cb-curriculum">
            <div className="cb-panel-header">
              <h3 className="cb-panel-title">Curriculum</h3>
              <span className="cb-count">{curriculum.length} lecciones</span>
            </div>
            {curriculum.length === 0 ? (
              <div className="cb-empty">
                <span className="cb-empty-icon">📋</span>
                <p>
                  El curriculum esta vacio. Agrega lecciones desde la
                  biblioteca.
                </p>
              </div>
            ) : (
              <div className="cb-curriculum-list">
                {curriculum.map((item, index) => (
                  <div className="cb-curriculum-row" key={item.id}>
                    <span className="cb-curriculum-order">{index + 1}</span>
                    <div className="cb-curriculum-item">
                      <LessonItem
                        lesson={item}
                        isInCurriculum={true}
                        onPreview={() => handleShowLessonPreview(item)}
                      />
                    </div>
                    <div className="cb-curriculum-controls">
                      <button
                        className="cb-ctrl-btn"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                        title="Mover arriba"
                      >
                        ↑
                      </button>
                      <button
                        className="cb-ctrl-btn"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === curriculum.length - 1}
                        title="Mover abajo"
                      >
                        ↓
                      </button>
                      <button
                        className="cb-ctrl-btn cb-ctrl-btn--delete"
                        onClick={() => handleDeleteFromCurriculum(index)}
                        title="Quitar del curriculum"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cb-library">
            <div className="cb-panel-header">
              <h3 className="cb-panel-title">Biblioteca de lecciones</h3>
              <span className="cb-count">{lessons.length} disponibles</span>
            </div>
            {lessons.length === 0 ? (
              <div className="cb-empty">
                <span className="cb-empty-icon">📚</span>
                <p>No hay lecciones creadas aun.</p>
              </div>
            ) : (
              <div className="cb-library-list">
                {lessons.map((lesson) => (
                  <LessonItem
                    lesson={lesson}
                    key={lesson.id}
                    onAdd={() => handleAddToCurriculum(lesson)}
                    onPreview={() => handleShowLessonPreview(lesson)}
                    isAdded={curriculum.some((c) => c.id === lesson.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {overlay && (
        <LessonPreview lesson={currentLesson} onClose={handleClosePreview} />
      )}
    </>
  );
}
