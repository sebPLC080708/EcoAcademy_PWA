import { useState } from "react";
export function useQuizLesson(totalQuestions, onFinished) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  function nextQuestion() {
    if (!selectedOption) {
      alert("Selecciona una opcion");
      return;
    }
    if (selectedOption.isCorrect) {
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedOption(null);
      } else {
        onFinished();
      }
    } else {
      alert("Respuesta incorrecta");
    }
  }

  return { currentIndex, setSelectedOption, nextQuestion, selectedOption };
}
