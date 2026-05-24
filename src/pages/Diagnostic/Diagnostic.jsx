import "./Diagnostic.css";
import { useDiagnostic } from "../../hooks/useDiagnostic";
import { Question } from "../../components/Question/Question";
import { useLoaderData } from "react-router";
import CourseCard from "../../components/CourseCard/CourseCard.jsx";

export function Diagnostic() {
  const questionsArray = useLoaderData();
  const {
    currentIndex,
    nextQuestion,
    quizError,
    selectedOption,
    setSelectedOption,
    showOverlay,
    recommendedCourses,
    skipDiagnostic,
    finishDiagnostic,
  } = useDiagnostic(questionsArray.length);
  const currentQuestion = questionsArray[currentIndex];

  return (
    <div className="diagnostic-shell">
      {/* ── Top bar ─────────────────────────────────────────────────── */}
      <header className="diag-topbar">
        <div className="diag-progress-wrap">
          <span className="diag-progress-label">
            {currentIndex + 1} / {questionsArray.length}
          </span>
          <div className="diag-progress-track">
            <div
              className="diag-progress-fill"
              style={{
                width: `${((currentIndex + 1) / questionsArray.length) * 100}%`,
              }}
            />
          </div>
        </div>
        <button
          className="diag-skip-btn"
          onClick={() => skipDiagnostic("/dashboard")}
        >
          Omitir
        </button>
      </header>

      {/* ── Body ────────────────────────────────────────────────────── */}
      <main className="diag-body">
        <div className="diag-content-wrap">
          <div className="diag-exam-header">
            <h1 className="diag-exam-title">Examen Diagnóstico</h1>
            <p className="diag-exam-subtitle">
              Responde para descubrir tus áreas de oportunidad
            </p>
          </div>

          <div className="diag-question-card">
            <p className="diag-question-eyebrow">Pregunta {currentIndex + 1}</p>
            <Question
              statement={currentQuestion.statement}
              options={currentQuestion.options}
              onSelectOption={setSelectedOption}
              selectedOption={selectedOption}
            />
            {quizError && <p className="diag-error">{quizError}</p>}
            <button
              className="diag-next-btn"
              onClick={() => nextQuestion(currentQuestion)}
            >
              {currentIndex < questionsArray.length - 1
                ? "Siguiente pregunta →"
                : "Ver mis resultados"}
            </button>
          </div>
        </div>
      </main>

      {/* ── Results overlay ─────────────────────────────────────────── */}
      {showOverlay && (
        <div className="diag-overlay-backdrop">
          <div className="diag-overlay-card">
            {recommendedCourses.length === 0 ? (
              <>
                <div className="diag-overlay-icon">🌿</div>
                <h2 className="diag-overlay-title">¡Excelente resultado!</h2>
                <p className="diag-overlay-subtitle">
                  Respondiste todas las preguntas correctamente. Tienes una base
                  sólida — estás listo para explorar cualquier curso del
                  catálogo.
                </p>
              </>
            ) : (
              <>
                <div className="diag-overlay-icon">📚</div>
                <h2 className="diag-overlay-title">Tus áreas de refuerzo</h2>
                <p className="diag-overlay-subtitle">
                  Basándonos en tus respuestas, te recomendamos estos cursos
                  para fortalecer tu conocimiento:
                </p>
                <div className="diag-overlay-grid">
                  {recommendedCourses.map((course) => (
                    <CourseCard
                      course={course}
                      url={`/courses/${course.id}/presentation`}
                      key={course.id}
                    />
                  ))}
                </div>
              </>
            )}

            <button
              className="diag-overlay-cta"
              onClick={() => finishDiagnostic("/catalog")}
            >
              Ver catálogo completo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
