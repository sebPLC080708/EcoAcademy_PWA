export function useQuizEditor(questions, onChange) {
  function handleStatementChange(questionIndex, newValue) {
    const newQuestions = questions.map((q, i) =>
      i === questionIndex ? { ...q, statement: newValue } : q,
    );
    onChange(newQuestions);
  }

  function handleDeleteQuestion(questionIndex) {
    onChange(questions.filter((_, i) => i !== questionIndex));
  }

  function handleAddQuestion() {
    onChange([...questions, { statement: "", options: [] }]);
  }

  function handleAddOption(questionIndex) {
    const newOption = { answer: "", isCorrect: false };
    const newQuestions = questions.map((q, i) =>
      i === questionIndex ? { ...q, options: [...q.options, newOption] } : q,
    );
    onChange(newQuestions);
  }

  function handleDeleteOption(questionIndex, optionIndex) {
    const newQuestions = questions.map((q, i) =>
      i === questionIndex
        ? { ...q, options: q.options.filter((_, oi) => oi !== optionIndex) }
        : q,
    );
    onChange(newQuestions);
  }

  function handleOptionAnswerChange(questionIndex, optionIndex, newValue) {
    const newQuestions = questions.map((q, i) =>
      i === questionIndex
        ? {
            ...q,
            options: q.options.map((o, oi) =>
              oi === optionIndex ? { ...o, answer: newValue } : o,
            ),
          }
        : q,
    );
    onChange(newQuestions);
  }

  function handleToggleCorrect(questionIndex, optionIndex) {
    const newQuestions = questions.map((q, i) =>
      i === questionIndex
        ? {
            ...q,
            options: q.options.map((o, oi) => ({
              ...o,
              isCorrect: oi === optionIndex,
            })),
          }
        : q,
    );
    onChange(newQuestions);
  }

  return {
    handleStatementChange,
    handleDeleteQuestion,
    handleAddQuestion,
    handleAddOption,
    handleDeleteOption,
    handleOptionAnswerChange,
    handleToggleCorrect,
  };
}
