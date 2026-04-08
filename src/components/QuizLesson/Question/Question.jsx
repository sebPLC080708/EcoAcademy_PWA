import "./Question.css";
export function Question({ statement, options, onSelectOption }) {
  let optionsList = options.map((option, index) => (
    <div key={index} className="option">
      <input
        type="radio"
        name="option"
        id={index}
        value={option.answer}
        onChange={() => onSelectOption(option)}
      />
      <label htmlFor={index} className="option-label">
        {option.answer}
      </label>
    </div>
  ));
  return (
    <div className="question">
      <div className="question-statement">{statement}</div>
      <div className="question-options-list">{optionsList}</div>
    </div>
  );
}
