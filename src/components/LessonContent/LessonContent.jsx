import { QuizLesson } from "../QuizLesson/QuizLesson";
import { VideoLesson } from "../VideoLesson/VideoLesson";
import { LectureLesson } from "../LectureLesson/LectureLesson";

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

  // lecture — supports plain string (legacy) and array of content blocks
  return <LectureLesson rawContent={content.rawContent} />;
}
