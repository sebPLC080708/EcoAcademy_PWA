import "./QuizEditor.css";
import { useQuizEditor } from "../../hooks/useQuizEditor";
//questions -- > [{statement: "Texto de la pregunta", options: [ { answer: "Opción A", isCorrect: false }, { answer: "Opción B", isCorrect: true }]}]

export function QuizEditor({ questions, onChange }) {
  const {
    handleStatementChange,
    handleDeleteQuestion,
    handleAddQuestion,
    handleAddOption,
    handleDeleteOption,
    handleOptionAnswerChange,
    handleToggleCorrect,
  } = useQuizEditor(questions, onChange);
  return (
    <section className="QuizEditor-section">
      {questions.map((question, index) => (
        <div className="QuizEditor-quesiton-card" key={index}>
          <div className="question-card-text-area">
            <input
              type="text"
              value={question.statement}
              onChange={(e) => handleStatementChange(index, e.target.value)}
            />
          </div>
          <div className="question-card-option-list">
            {question.options.map((option, optionIndex) => (
              <div
                className="question-card-radio-btn-container"
                key={optionIndex}
              >
                <input
                  type="radio"
                  name={`question-${index}-radio`}
                  id={`radio-${index}-${optionIndex}`}
                  checked={option.isCorrect}
                  onChange={() => handleToggleCorrect(index, optionIndex)}
                />
                <input
                  type="text"
                  value={option.answer}
                  onChange={(e) =>
                    handleOptionAnswerChange(index, optionIndex, e.target.value)
                  }
                />
                <button
                  type="button"
                  className="question-card-btn-delete-option"
                  onClick={() => handleDeleteOption(index, optionIndex)}
                >
                  Borrar opcion
                </button>
              </div>
            ))}
          </div>
          <div className="question-card-btn-container">
            <button
              type="button"
              className="question-card-btn-add-option"
              onClick={() => handleAddOption(index)}
            >
              Agregar opcion a la pregunta
            </button>
            <button
              type="button"
              className="question-card-btn-delete-question"
              onClick={() => handleDeleteQuestion(index)}
            >
              Borrar pregunta
            </button>
            <button
              type="button"
              className="question-card-btn-add-question"
              onClick={handleAddQuestion}
            >
              Agregar pregunta
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
