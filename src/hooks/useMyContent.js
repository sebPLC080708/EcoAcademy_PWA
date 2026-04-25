import { useState } from "react";
import { togglePublishCourse } from "../api/courses";

export function useMyContent(loaderCourses, loaderLessons) {
  const [courses, setCourses] = useState(loaderCourses);

  async function handleTogglePublish(courseId) {
    const updated = await togglePublishCourse(courseId);
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, is_published: updated.is_published } : c,
      ),
    );
  }

  return { courses, handleTogglePublish };
}
