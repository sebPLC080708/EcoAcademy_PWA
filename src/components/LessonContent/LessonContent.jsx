import { FullQuizLesson } from "../FullQuizLesson/FullQuizLesson";
import { VideoLesson } from "../VideoLesson/VideoLesson";
import { useMemo } from "react";
import { randomArray } from "../../utils/randomArray.js";
import { LectureLesson } from "../LectureLesson/LectureLesson";

export function LessonContent({ lesson, onQuizFinished }) {
  const { category } = lesson;
  const content = lesson.lessonContent;

  // useMemo must be at the top level — React hook rules forbid conditional hooks.
  // We pass the raw content; useMemo is a no-op cost for non-quiz lessons.
  const shuffledQuestions = useMemo(
    () => (category === "quiz" ? randomArray(content.rawContent, 10) : []),
    [category, content.rawContent],
  );

  if (category === "video") {
    return <VideoLesson url={content.rawContent} title={content.title} />;
  }

  if (category === "quiz") {
    return (
      <FullQuizLesson
        questionsArray={shuffledQuestions}
        onFinished={onQuizFinished}
      />
    );
  }

  return <LectureLesson rawContent={content.rawContent} />;
}
