import "./Question.css";

/**
 * Renders a single quiz question.
 *
 * groupName  — radio group name. Must be unique per question when multiple
 *              questions are visible at once (e.g. "q-0", "q-1"). Defaults
 *              to "option" so the old QuizLesson keeps working unchanged.
 *
 * submitted  — when true, interaction is disabled and each option is colored
 *              to show whether it was correct, wrong, or the missed answer.
 */
export function Question({
  statement,
  options,
  onSelectOption,
  selectedOption,
  groupName = "option",
  submitted = false,
}) {
  return (
    <div className="question">
      <div className="question-statement">{statement}</div>
      <div className="question-options-list">
        {options.map((option, optIdx) => {
          // Build the review-mode modifier class
          let reviewClass = "";
          if (submitted) {
            if (option === selectedOption) {
              // The option the user actually chose
              reviewClass = option.isCorrect
                ? "option--correct"
                : "option--wrong";
            } else if (option.isCorrect) {
              // The right answer the user did NOT choose
              reviewClass = "option--missed-correct";
            }
          }

          // Unique id per option — avoids label/input collisions when
          // multiple Question instances are on the page simultaneously
          const uniqueId = `${groupName}-opt${optIdx}`;

          return (
            <div
              key={option.answer}
              className={`option${reviewClass ? ` ${reviewClass}` : ""}${submitted ? " option--disabled" : ""}`}
              onClick={
                submitted
                  ? undefined
                  : () => {
                      onSelectOption(option);
                    }
              }
            >
              <input
                type="radio"
                name={groupName}
                id={uniqueId}
                value={option.answer}
                checked={selectedOption === option}
                onChange={() => {}}
                disabled={submitted}
              />
              <label htmlFor={uniqueId} className="option-label">
                {option.answer}
              </label>

              {/* Review icons — only rendered after submission */}
              {submitted && option === selectedOption && (
                <span
                  className={`option-review-icon${option.isCorrect ? " option-review-icon--ok" : " option-review-icon--fail"}`}
                >
                  {option.isCorrect ? "✓" : "✗"}
                </span>
              )}
              {submitted && option.isCorrect && option !== selectedOption && (
                <span className="option-review-icon option-review-icon--hint">
                  ✓
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
