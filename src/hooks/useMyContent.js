import { useState } from "react";
import { togglePublishCourse } from "../api/courses";

export function useMyContent(loaderCourses, loaderLessons) {
  const [courses, setCourses] = useState(loaderCourses);
  const [overlay, setOverlay] = useState(false);
  const [currentLesson, setCurrentLesson] = useState({});

  async function handleTogglePublish(courseId) {
    const updated = await togglePublishCourse(courseId);
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, is_published: updated.is_published } : c,
      ),
    );
  }

  function handleShowLessonPreview(lesson) {
    setCurrentLesson(lesson);
    setOverlay(true);
  }

  function handleClosePreview() {
    setOverlay(false);
  }

  return {
    courses,
    handleTogglePublish,
    handleShowLessonPreview,
    overlay,
    handleClosePreview,
    currentLesson,
  };
}
