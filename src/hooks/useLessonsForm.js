import { useState } from "react";

export function useLessonsForm(loaderLessons) {
  const [lessons, setLessons] = useState(loaderLessons ?? []);

  function handleLessonCreated(newLesson) {
    setLessons((prev) => [newLesson, ...prev]);
  }

  function handleLessonUpdated(updatedLesson) {
    setLessons((prev) =>
      prev.map((l) => (l.id === updatedLesson.id ? updatedLesson : l)),
    );
  }

  return { lessons, handleLessonCreated, handleLessonUpdated };
}
