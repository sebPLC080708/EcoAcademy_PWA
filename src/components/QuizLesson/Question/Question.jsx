import "./Question.css";
export function Question({
  statement,
  options,
  onSelectOption,
  selectedOption,
}) {
  let optionsList = options.map((option) => (
    <div key={option.answer} className="option" onClick={() => onSelectOption(option)}>
      <input
        type="radio"
        name="option"
        id={option.answer}
        value={option.answer}
        checked={selectedOption === option}
        onChange={() => {}}
      />
      <label htmlFor={option.answer} className="option-label">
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
