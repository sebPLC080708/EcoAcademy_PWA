import "./QuizLesson.css";
import { useState } from "react";
import { useQuizLesson } from "../../hooks/useQuizLesson";
import { Question } from "./Question/Question";

export function QuizLesson({ questionsArray }) {
  const { currentIndex, setSelectedOption, nextQuestion, selectedOption } =
    useQuizLesson(questionsArray.length);
  const currentQuestion = questionsArray[currentIndex];

  return (
    <div className="lesson-quiz-wrapper">
      <Question
        statement={currentQuestion.statement}
        options={currentQuestion.options}
        onSelectOption={setSelectedOption}
        selectedOption={selectedOption}
      />
      <button className="next-check-btn" onClick={nextQuestion}>
        Next Question
      </button>
    </div>
  );
}
