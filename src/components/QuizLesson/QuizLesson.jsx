import "./QuizLesson.css";
import { useQuizLesson } from "../../hooks/useQuizLesson";
import { Question } from "./Question/Question";

export function QuizLesson({ questionsArray, onFinished }) {
  const {
    currentIndex,
    setSelectedOption,
    nextQuestion,
    selectedOption,
    quizError,
  } = useQuizLesson(questionsArray.length, onFinished);
  const currentQuestion = questionsArray[currentIndex];

  return (
    <div className="lesson-quiz-wrapper">
      <div className="quiz-progress">
        Pregunta {currentIndex + 1} de {questionsArray.length}
      </div>
      <Question
        statement={currentQuestion.statement}
        options={currentQuestion.options}
        onSelectOption={setSelectedOption}
        selectedOption={selectedOption}
      />
      {quizError && <p className="quiz-error">{quizError}</p>}
      <button className="next-check-btn" onClick={nextQuestion}>
        {currentIndex < questionsArray.length - 1
          ? "Siguiente pregunta"
          : "Finalizar quiz"}
      </button>
    </div>
  );
}
