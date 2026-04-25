import { useState } from "react";

export function useLessonsForm(loaderLessons) {
  const [lessons, setLessons] = useState(loaderLessons ?? []);

  function handleLessonCreated(newLesson) {
    setLessons((prev) => [newLesson, ...prev]);
  }

  return { lessons, handleLessonCreated };
}