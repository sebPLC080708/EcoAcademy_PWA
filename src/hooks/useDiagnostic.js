import { useState } from "react";
import { getCourseToRecommend, markDiagnosticDone } from "../api/diagnostic";
import { useNavigate } from "react-router";

export function useDiagnostic(arrayLength) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [incorrectCategories, setIncorrectCategories] = useState([]);
  const [quizError, setQuizError] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const navigate = useNavigate();

  function nextQuestion(currentQuestion) {
    setQuizError(null);
    if (!selectedOption) {
      setQuizError("Selecciona una opción antes de continuar");
      return;
    }

    const isWrong = currentQuestion && !selectedOption.isCorrect;
    if (currentIndex < arrayLength - 1) {
      if (isWrong)
        setIncorrectCategories((prev) => [...prev, currentQuestion.category]);
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
    } else {
      // Build final list without relying on stale state from this render
      const finalCategories = isWrong
        ? [...incorrectCategories, currentQuestion.category]
        : incorrectCategories;
      setQuizFinished(true);
      evaluate(finalCategories);
    }
  }

  async function evaluate(finalCategories) {
    const unique = [...new Set(finalCategories)];
    const results = await Promise.allSettled(unique.map(getCourseToRecommend));
    const courses = results
      .filter((r) => r.status === "fulfilled" && r.value)
      .map((r) => r.value);
    setRecommendedCourses(courses);
    setShowOverlay(true);
  }

  async function skipDiagnostic(destination = "/catalog") {
    try {
      await markDiagnosticDone();
    } catch (err) {
      console.error(err);
    }
    navigate(destination);
  }

  return {
    currentIndex,
    nextQuestion,
    selectedOption,
    setSelectedOption,
    quizError,
    showOverlay,
    quizFinished,
    recommendedCourses,
    skipDiagnostic,
  };
}
