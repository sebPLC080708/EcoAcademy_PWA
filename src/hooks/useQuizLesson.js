import { useState } from "react";
export function useQuizLesson(totalQuestions, onFinished) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizError, setQuizError] = useState(null);

  function nextQuestion() {
    if (!selectedOption) {
      setQuizError("Selecciona una opción antes de continuar");
      return;
    }
    if (selectedOption.isCorrect) {
      setQuizError(null);
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedOption(null);
      } else {
        onFinished();
      }
    } else {
      setQuizError("Respuesta incorrecta, intenta de nuevo");
    }
  }

  return { currentIndex, setSelectedOption, nextQuestion, selectedOption, quizError };
}
