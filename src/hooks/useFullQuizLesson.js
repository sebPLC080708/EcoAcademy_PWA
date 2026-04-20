import { useState } from "react";

/**
 * }
 *
 * @param {Array}    questionsArray  — the full array of question objects
 * @param {Function} onFinished      — called when the user passes (≥ 80%)
 *
 * Returns:
 *   answers         : { [questionIndex]: optionObject }
 *   setAnswer       : (index, option) => void
 *   status          : "answering" | "passed" | "failed"
 *   score           : { correct: number, total: number } | null
 *   validationError : string | null
 *   evaluate        : () => void
 *   retry           : () => void
 */
export function useFullQuizLesson(questionsArray, onFinished) {
  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState("answering");
  const [score, setScore] = useState(null);
  const [validationError, setValidationError] = useState(null);

  // Spread previous answers, overwrite the entry at [index]
  function setAnswer(index, option) {
    setAnswers((prev) => ({ ...prev, [index]: option }));
    // Clear the validation error as soon as the user answers any question
    if (validationError) setValidationError(null);
  }

  function evaluate() {
    // Every question must have an answer before evaluating
    if (Object.keys(answers).length < questionsArray.length) {
      setValidationError("Responde todas las preguntas antes de evaluar.");
      return;
    }

    // Count correct answers by iterating over every question index
    let correct = 0;
    questionsArray.forEach((_, index) => {
      if (answers[index]?.isCorrect) correct++;
    });

    const newScore = { correct, total: questionsArray.length };
    setScore(newScore);

    // 80% threshold: correct / total >= 0.8
    if (correct / questionsArray.length >= 0.8) {
      setStatus("passed");
      onFinished(); // unlocks the "Marcar como completada" button in Course.jsx
    } else {
      setStatus("failed");
    }
  }

  function retry() {
    setAnswers({});
    setStatus("answering");
    setScore(null);
    setValidationError(null);
  }

  return {
    answers,
    setAnswer,
    status,
    score,
    validationError,
    evaluate,
    retry,
  };
}
