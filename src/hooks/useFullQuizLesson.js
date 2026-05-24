import { useState } from "react";
import { randomArray } from "../utils/randomArray.js";

const QUIZ_LIMIT = 10;

function buildShuffledQuiz(rawQuestions) {
  return randomArray(rawQuestions, QUIZ_LIMIT).map((q) => ({
    ...q,
    options: randomArray(q.options, q.options.length),
  }));
}

export function useFullQuizLesson(rawQuestions, onFinished) {
  const [questions, setQuestions] = useState(() =>
    buildShuffledQuiz(rawQuestions),
  );
  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState("answering");
  const [score, setScore] = useState(null);
  const [validationError, setValidationError] = useState(null);

  function setAnswer(index, option) {
    setAnswers((prev) => ({ ...prev, [index]: option }));
    if (validationError) setValidationError(null);
  }

  function evaluate() {
    if (Object.keys(answers).length < questions.length) {
      setValidationError("Responde todas las preguntas antes de evaluar.");
      return;
    }

    let correct = 0;
    questions.forEach((_, index) => {
      if (answers[index]?.isCorrect) correct++;
    });

    const newScore = { correct, total: questions.length };
    setScore(newScore);

    if (correct / questions.length >= 0.8) {
      setStatus("passed");
      onFinished();
    } else {
      setStatus("failed");
    }
  }

  function retry() {
    setQuestions(buildShuffledQuiz(rawQuestions));
    setAnswers({});
    setStatus("answering");
    setScore(null);
    setValidationError(null);
  }

  return {
    questions,
    answers,
    setAnswer,
    status,
    score,
    validationError,
    evaluate,
    retry,
  };
}
