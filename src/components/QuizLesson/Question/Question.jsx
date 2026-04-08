import "./Question.css";
export function Question({
  statement,
  options,
  onSelectOption,
  selectedOption,
}) {
  let optionsList = options.map((option, index) => (
    <div key={index} className="option" onClick={() => onSelectOption(option)}>
      <input
        type="radio"
        name="option"
        id={index}
        value={option.answer}
        checked={selectedOption === option}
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
