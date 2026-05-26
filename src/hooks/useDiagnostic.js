import { useState } from "react";
import { getCourseToRecommend, markDiagnosticDone } from "../api/diagnostic";
import { useNavigate } from "react-router";
import { useAuth } from "./useAuth";

export function useDiagnostic(arrayLength) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [incorrectCategories, setIncorrectCategories] = useState([]);
  const [quizError, setQuizError] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const navigate = useNavigate();
  const { markDiagnosticTaken, setTotalPoints } = useAuth();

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

  // Just navigate away — does NOT mark the diagnostic as taken.
  // The user can still take it later from the Header.
  function skipDiagnostic(destination = "/dashboard") {
    navigate(destination);
  }

  // Mark as taken and navigate. Called after the user actually finishes.
  async function finishDiagnostic(destination = "/catalog") {
    try {
      const result = await markDiagnosticDone();
      markDiagnosticTaken();
      // Refresca el Header si el backend devolvió el total actualizado
      // (incluye los puntos del badge diagnostic_taken si recién se otorgó).
      if (result?.totalPoints != null) {
        setTotalPoints(result.totalPoints);
      }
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
    finishDiagnostic,
  };
}
