import "./FullQuizLesson.css";
import { useFullQuizLesson } from "../../hooks/useFullQuizLesson";
import { Question } from "../Question/Question.jsx";

export function FullQuizLesson({ rawQuestions, onFinished }) {
  const {
    questions,
    answers,
    setAnswer,
    status,
    score,
    validationError,
    evaluate,
    retry,
  } = useFullQuizLesson(rawQuestions, onFinished);

  const isSubmitted = status !== "answering";
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="fql-wrapper">
      {/* ── Result banner — visible only after evaluation ── */}
      {isSubmitted && (
        <div className={`fql-result-banner fql-result-banner--${status}`}>
          <span className="fql-result-icon" aria-hidden="true">
            {status === "passed" ? "✓" : "✗"}
          </span>
          <div className="fql-result-body">
            <strong className="fql-result-title">
              {status === "passed" ? "¡Aprobado!" : "Reprobado"}
            </strong>
            <span className="fql-result-detail">
              {score.correct} de {score.total} correctas&nbsp;(
              {Math.round((score.correct / score.total) * 100)}%)
            </span>
            {status === "failed" && (
              <span className="fql-result-hint">
                Necesitas el 80% para completar esta lección.
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── Progress bar — visible only while answering ── */}
      {!isSubmitted && (
        <div className="fql-progress-wrap">
          <div className="fql-progress-header">
            <span className="fql-progress-label">Progreso</span>
            <span className="fql-progress-count">
              {answeredCount} / {questions.length}
            </span>
          </div>
          <div className="fql-progress-track">
            <div
              className="fql-progress-fill"
              style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* ── Questions list ── */}
      <div className="fql-questions">
        {questions.map((question, index) => (
          <div key={index} className="fql-question-item">
            <span
              className={`fql-question-number${
                isSubmitted
                  ? answers[index]?.isCorrect
                    ? " fql-question-number--correct"
                    : " fql-question-number--wrong"
                  : answers[index]
                    ? " fql-question-number--answered"
                    : ""
              }`}
            >
              {index + 1}
            </span>
            <div className="fql-question-body">
              <Question
                statement={question.statement}
                options={question.options}
                onSelectOption={(option) => setAnswer(index, option)}
                selectedOption={answers[index] ?? null}
                groupName={`q-${index}`}
                submitted={isSubmitted}
              />
            </div>
          </div>
        ))}
      </div>

      {/* ── Footer: validation error + action buttons ── */}
      <div className="fql-footer">
        {validationError && (
          <p className="fql-validation-error" role="alert">
            {validationError}
          </p>
        )}

        {!isSubmitted && (
          <button className="fql-btn fql-btn--evaluate" onClick={evaluate}>
            Evaluar quiz
          </button>
        )}

        {status === "failed" && (
          <button className="fql-btn fql-btn--retry" onClick={retry}>
            Intentar de nuevo
          </button>
        )}
      </div>
    </div>
  );
}
