import { QuizLesson } from "../QuizLesson/QuizLesson";
import { VideoLesson } from "../VideoLesson/VideoLesson";

export function LessonContent({ lesson, onQuizFinished }) {
  const { category } = lesson;
  const content = lesson.lessonContent;

  if (category === "video") {
    return <VideoLesson url={content.rawContent} title={content.title} />;
  }

  if (category === "quiz") {
    return (
      <QuizLesson
        questionsArray={content.rawContent}
        onFinished={onQuizFinished}
      />
    );
  }

  // Default: lecture — plain text content
  return <p className="lesson-text">{content.rawContent}</p>;
}
