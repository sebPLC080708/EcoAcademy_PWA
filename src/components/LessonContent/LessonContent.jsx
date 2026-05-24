import { FullQuizLesson } from "../FullQuizLesson/FullQuizLesson";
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
      <FullQuizLesson
        rawQuestions={content.rawContent}
        onFinished={onQuizFinished}
      />
    );
  }

  return <LectureLesson rawContent={content.rawContent} />;
}
